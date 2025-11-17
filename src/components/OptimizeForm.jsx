import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  TextField, Button, MenuItem, Grid, Typography, Divider, 
  Box, Card, CardContent, Switch, FormControlLabel, 
  ToggleButton, ToggleButtonGroup, Collapse, InputAdornment,
  Alert
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { postOptimize } from "../api";

// Icons
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import StorageIcon from '@mui/icons-material/Storage';
import DnsIcon from '@mui/icons-material/Dns';
import MemoryIcon from '@mui/icons-material/Memory';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';

const UNIT_TYPES = ["Hrs", "Quantity"];
const PURCHASE_OPTIONS = ["OnDemand", "Reserved", "Spot"];
const ARCHITECTURES = ["x86_64", "arm64", "i386"];
const PRODUCT_FAMILIES = ["General Purpose", "Compute Optimized", "Memory Optimized", "Storage Optimized", "FPGA", "GPU instance"];
const TENANCIES = ["default", "dedicated", "host"];
const OPERATING_SYSTEMS = [
  { id: 1, label: "Linux/UNIX" },
  { id: 2, label: "Windows" },
  { id: 3, label: "RHEL" }
];
const VOLUME_TYPES_EBS = ["gp3", "gp2", "io1", "io2", "st1", "sc1"];
const STORAGE_CLASSES_S3 = ["STANDARD", "STANDARD_IA", "ONEZONE_IA", "GLACIER"];

export default function OptimizeForm({ onJobCreated }) {
  const [enableEBS, setEnableEBS] = useState(false);
  const [enableS3, setEnableS3] = useState(false);

  const { control, handleSubmit, setValue, watch } = useForm({
    mode: "onChange", // helps validation
    defaultValues: {
      // --- CORE (EC2) ---
      // Rule: NEVER leave these undefined. Use "" or null.
      providers: ["aws"], 
      budget: 1000,
      unit_type: "Hrs",
      purchase_option: "OnDemand",
      
      // Flags
      ignore_free: false,
      horizontal_scaling: false,
      licenses: false,

      // Capacity Specs
      vcpu_amount: 2,
      memory_gb: 4,
      storage_gb: 30, 
      gpu_count: 0,
      gpu_memory: 0,

      // Instance Attributes
      cpu_architecture: "x86_64",
      product_family: "General Purpose",
      instance_family: "", 
      tenancy: "default",
      operating_system: 1,

      // --- NESTED (EBS) ---
      ebs_storage_media: "SSD",
      ebs_volume_type: "gp3",
      ebs_max_volume_size: 100,
      ebs_max_iops_volume: 3000,
      ebs_max_throughput_volume: 125,
      ebs_usage_type: "General",

      // --- NESTED (S3) ---
      s3_storage_class: "STANDARD",
      s3_volume_type: "Standard",
      s3_usage_type: "General",
      s3_durability: "99.999999999%"
    }
  });

  const providers = watch("providers");
  const mutation = useMutation({
    mutationFn: (data) => postOptimize(data)
  });

  const onSubmit = async (formData) => {
    const payload = {
      budget: Number(formData.budget),
      unit_type: formData.unit_type,
      purchase_option: formData.purchase_option,
      ignore_free: formData.ignore_free,
      horizontal_scaling: formData.horizontal_scaling,
      vcpu_amount: Number(formData.vcpu_amount),
      memory_gb: Number(formData.memory_gb),
      storage_gb: Number(formData.storage_gb),
      gpu_count: Number(formData.gpu_count),
      gpu_memory: Number(formData.gpu_memory),
      
      // Convert empty strings to null for the API
      cpu_architecture: formData.cpu_architecture || null,
      product_family: formData.product_family || null,
      instance_family: formData.instance_family || null,
      tenancy: formData.tenancy || null,
      operating_system: formData.operating_system ? Number(formData.operating_system) : null,
      
      licenses: formData.licenses,
      providers: formData.providers,

      ebs_args: enableEBS ? {
        storage_media: formData.ebs_storage_media,
        volume_type: formData.ebs_volume_type,
        max_volume_size: Number(formData.ebs_max_volume_size),
        max_iops_volume: Number(formData.ebs_max_iops_volume),
        max_throughput_volume: Number(formData.ebs_max_throughput_volume),
        usage_type: formData.ebs_usage_type,
      } : null,

      s3_args: enableS3 ? {
        storage_class: formData.s3_storage_class,
        volume_type: formData.s3_volume_type,
        usage_type: formData.s3_usage_type,
        durability: formData.s3_durability
      } : null
    };

    try {
      const res = await mutation.mutateAsync(payload);
      if (res?.job_id || res?.id) onJobCreated?.(res.job_id || res.id);
    } catch (e) {
      console.error(e);
    }
  };

  const handleProviderChange = (event, newProviders) => {
    if (newProviders.length) setValue("providers", newProviders);
  };

  return (
    <Card elevation={3}>
      <CardContent>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
          Job Configuration
        </Typography>
        
        {mutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Error: {mutation.error.message}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>

            {/* --- PROVIDERS --- */}
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" display="block" mb={1}>TARGET CLOUDS</Typography>
              <ToggleButtonGroup
                value={providers || []} // FIX: Ensure never undefined
                onChange={handleProviderChange}
                aria-label="cloud providers"
                fullWidth
                color="primary"
                size="small"
              >
                <ToggleButton value="aws">AWS</ToggleButton>
                <ToggleButton value="azure">Azure</ToggleButton>
                <ToggleButton value="gcp">GCP</ToggleButton>
              </ToggleButtonGroup>
            </Grid>

            <Grid item xs={12}><Divider /></Grid>

            {/* --- SECTION: COMPUTE (EC2) --- */}
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <MemoryIcon color="primary" />
                <Typography variant="h6">Compute Capacity</Typography>
              </Box>
            </Grid>

            {/* Note on logic below: value={field.value ?? ""} ensures React never sees 'undefined' */}
            
            <Grid item xs={4}>
              <Controller name="vcpu_amount" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="vCPU Count" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>
            <Grid item xs={4}>
              <Controller name="memory_gb" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="RAM (GB)" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>
            <Grid item xs={4}>
              <Controller name="storage_gb" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="Local Storage (GB)" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>

            <Grid item xs={6}>
              <Controller name="gpu_count" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="GPU Count" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>
            <Grid item xs={6}>
              <Controller name="gpu_memory" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="GPU Memory (GB)" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>


            <Grid item xs={12} sx={{ mt: 1 }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <SettingsSuggestIcon color="action" />
                <Typography variant="h6">Instance Attributes</Typography>
              </Box>
            </Grid>

            <Grid item xs={6} md={3}>
              <Controller name="cpu_architecture" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="Architecture" {...field} value={field.value ?? ""}>
                  {ARCHITECTURES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
              } />
            </Grid>
            <Grid item xs={6} md={3}>
               <Controller name="product_family" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="Product Family" {...field} value={field.value ?? ""}>
                  {PRODUCT_FAMILIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
              } />
            </Grid>
            <Grid item xs={6} md={3}>
              <Controller name="operating_system" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="OS" {...field} value={field.value ?? ""}>
                  {OPERATING_SYSTEMS.map(o => <MenuItem key={o.id} value={o.id}>{o.label}</MenuItem>)}
                </TextField>
              } />
            </Grid>
            <Grid item xs={6} md={3}>
              <Controller name="instance_family" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="Instance Family" placeholder="e.g. m5" {...field} value={field.value ?? ""} />
              } />
            </Grid>
            
             <Grid item xs={6} md={3}>
               <Controller name="purchase_option" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="Purchase Option" {...field} value={field.value ?? ""}>
                  {PURCHASE_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
              } />
            </Grid>
            <Grid item xs={6} md={3}>
               <Controller name="tenancy" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="Tenancy" {...field} value={field.value ?? ""}>
                  {TENANCIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
              } />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller name="budget" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="Budget Limit" type="number" 
                  InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }} 
                  {...field} 
                  value={field.value ?? ""}
                />
              } />
            </Grid>

            {/* For Switches, we use checked={field.value} instead of value */}
             <Grid item xs={12} sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Controller name="horizontal_scaling" control={control} render={({ field }) => 
                <FormControlLabel control={<Switch {...field} checked={field.value || false} />} label="Horizontal Scaling" />
              } />
              <Controller name="licenses" control={control} render={({ field }) => 
                <FormControlLabel control={<Switch {...field} checked={field.value || false} />} label="Include Licenses" />
              } />
              <Controller name="ignore_free" control={control} render={({ field }) => 
                <FormControlLabel control={<Switch {...field} checked={field.value || false} />} label="Ignore Free Tier" />
              } />
            </Grid>


            {/* --- SECTION: EBS --- */}
            <Grid item xs={12}><Divider /></Grid>
            <Grid item xs={12}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center" gap={1}>
                  <DnsIcon color={enableEBS ? "primary" : "disabled"} />
                  <Typography variant="subtitle1" color={enableEBS ? "textPrimary" : "textSecondary"}>
                    Block Storage (EBS)
                  </Typography>
                </Box>
                <Switch checked={enableEBS} onChange={(e) => setEnableEBS(e.target.checked)} />
              </Box>
              
              <Collapse in={enableEBS}>
                <Grid container spacing={2} sx={{ mt: 1, pl: 2, borderLeft: '3px solid #1976d2' }}>
                  <Grid item xs={6}>
                     <Controller name="ebs_volume_type" control={control} render={({ field }) => 
                      <TextField select fullWidth size="small" label="Volume Type" {...field} value={field.value ?? ""}>
                        {VOLUME_TYPES_EBS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                      </TextField>
                    } />
                  </Grid>
                  <Grid item xs={6}>
                     <Controller name="ebs_storage_media" control={control} render={({ field }) => 
                      <TextField select fullWidth size="small" label="Media" {...field} value={field.value ?? ""}>
                        <MenuItem value="SSD">SSD</MenuItem>
                        <MenuItem value="HDD">HDD</MenuItem>
                      </TextField>
                    } />
                  </Grid>
                  <Grid item xs={4}>
                     <Controller name="ebs_max_volume_size" control={control} render={({ field }) => 
                      <TextField fullWidth size="small" label="Size (GB)" type="number" {...field} value={field.value ?? ""} />
                    } />
                  </Grid>
                   <Grid item xs={4}>
                     <Controller name="ebs_max_iops_volume" control={control} render={({ field }) => 
                      <TextField fullWidth size="small" label="Max IOPS" type="number" {...field} value={field.value ?? ""} />
                    } />
                  </Grid>
                  <Grid item xs={4}>
                     <Controller name="ebs_max_throughput_volume" control={control} render={({ field }) => 
                      <TextField fullWidth size="small" label="Throughput (MB/s)" type="number" {...field} value={field.value ?? ""} />
                    } />
                  </Grid>
                </Grid>
              </Collapse>
            </Grid>

            {/* --- SECTION: S3 --- */}
            <Grid item xs={12}><Divider /></Grid>
            <Grid item xs={12}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center" gap={1}>
                  <StorageIcon color={enableS3 ? "primary" : "disabled"} />
                  <Typography variant="subtitle1" color={enableS3 ? "textPrimary" : "textSecondary"}>
                    Object Storage (S3)
                  </Typography>
                </Box>
                <Switch checked={enableS3} onChange={(e) => setEnableS3(e.target.checked)} />
              </Box>

              <Collapse in={enableS3}>
                <Grid container spacing={2} sx={{ mt: 1, pl: 2, borderLeft: '3px solid #ed6c02' }}>
                   <Grid item xs={12}>
                     <Controller name="s3_storage_class" control={control} render={({ field }) => 
                      <TextField select fullWidth size="small" label="Storage Class" {...field} value={field.value ?? ""}>
                        {STORAGE_CLASSES_S3.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                      </TextField>
                    } />
                  </Grid>
                  <Grid item xs={6}>
                    <Controller name="s3_durability" control={control} render={({ field }) => 
                      <TextField fullWidth size="small" label="Durability" {...field} value={field.value ?? ""} />
                    } />
                  </Grid>
                  <Grid item xs={6}>
                     <Controller name="s3_usage_type" control={control} render={({ field }) => 
                      <TextField fullWidth size="small" label="Usage Type" {...field} value={field.value ?? ""} />
                    } />
                  </Grid>
                </Grid>
              </Collapse>
            </Grid>

            <Grid item xs={12} sx={{ mt: 2 }}>
              <Button 
                type="submit" 
                variant="contained" 
                fullWidth 
                size="large"
                disabled={mutation.isPending}
                startIcon={mutation.isPending ? null : <CloudUploadIcon />}
              >
                {mutation.isPending ? "Calculating Optimization..." : "Run Optimization"}
              </Button>
            </Grid>

          </Grid>
        </form>
      </CardContent>
    </Card>
  );
}