import React, { useEffect } from "react";
import { Controller, useWatch } from "react-hook-form";
import {
  TextField, MenuItem, Typography, Divider,
  Card, CardContent, InputAdornment, Checkbox, 
  FormControlLabel, Stack, Box, Tooltip, Collapse
} from "@mui/material";

// Icons
import MemoryIcon from '@mui/icons-material/Memory';
import SpeedIcon from '@mui/icons-material/Speed';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import TrafficIcon from '@mui/icons-material/Traffic';
import LockIcon from '@mui/icons-material/Lock'; 
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

const PURCHASE_OPTIONS = ["Any (Best Price)", "OnDemand", "Reserved"];

// Terms: Label for display, Value for API
const RESERVATION_TERMS = [
    { label: "Any (Best Term)", value: "Any" },
    { label: "1 Year", value: "1yr" },
    { label: "3 Years", value: "3yr" }
];

const ARCHITECTURES = [
  { label: "x86_64 (Intel/AMD)", value: 64 },
  { label: "Arm64 (Graviton/Ampere)", value: 642 }
];
const INSTANCE_FAMILIES = ["Any", "General purpose", "Memory optimized", "Storage optimized", "Machine Learning ASIC Instances", "GPU instance"];
const TENANCIES = ["Shared", "Dedicated"];

const AWS_OPERATING_SYSTEMS = ["Linux", "Ubuntu", "Windows", "RHEL", "SUSE"];
const AZURE_OPERATING_SYSTEMS = ["Linux", "Windows"];

export default function ComputeForm({ control, setValue }) { 
  
  // Watch values
  const gpuCount = useWatch({ control, name: "gpu_count" }) || 0;
  const gpuMemory = useWatch({ control, name: "gpu_memory" }) || 0;
  const isHorizontal = useWatch({ control, name: "horizontal_scaling" });
  const providers = useWatch({ control, name: "providers" }) || []; 
  const currentOS = useWatch({ control, name: "operating_system" });
  
  // Watch Purchase Option to toggle Reservation Term
  const purchaseOption = useWatch({ control, name: "purchase_option" });

  const isGpuMode = Number(gpuCount) > 0 || Number(gpuMemory) > 0;
  const hasAzure = providers.includes("Azure");
  
  // Logic: Disable GPU Memory if Azure is in the selection pool (regardless of others)
  const isAzureSelected = hasAzure; 

  const isAzureOnly = providers.length === 1 && hasAzure;
  const availableOS = hasAzure ? AZURE_OPERATING_SYSTEMS : AWS_OPERATING_SYSTEMS;

  // Logic: Auto-Correct OS
  useEffect(() => {
    if (currentOS && !availableOS.includes(currentOS)) {
       setValue("operating_system", currentOS === "Windows" ? "Windows" : "Linux");
    }
  }, [hasAzure, currentOS, availableOS, setValue]);

  // Logic: Auto-Select GPU Family
  useEffect(() => {
    if (isGpuMode) {
       setValue("instance_family", "GPU instance");
    }
  }, [isGpuMode, setValue]);

  let gpuMemoryHelper = "";
  if (isAzureSelected) gpuMemoryHelper = "Not supported by Azure";
  
  let osHelperText = "";
  if (hasAzure && providers.includes("AWS")) osHelperText = "Specific distros hidden for Azure compatibility.";
  else if (isAzureOnly) osHelperText = "Azure pricing is simplified to Linux vs Windows.";

  return (
    <Card elevation={5} sx={{ height: "100%", color: "white", bgcolor: '#1e1e1e' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
          <MemoryIcon color="primary" /> Compute Instance
        </Typography>
        
        <Divider sx={{ mb: 2, borderColor: "rgba(255,255,255,0.1)" }} />

        <Stack spacing={3}>
          
          <Typography variant="caption" fontWeight="bold" color="text.secondary">RESOURCES</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller name="vcpu_amount" control={control} render={({ field }) =>
              <TextField fullWidth size="small" label="vCPU Count" type="number" required {...field} value={field.value ?? ""} 
                  InputProps={{ endAdornment: <InputAdornment position="end">Cores</InputAdornment> }}
              />
            } />

            <Controller name="memory_gb" control={control} render={({ field }) =>
              <TextField fullWidth size="small" label="RAM" type="number" required {...field} value={field.value ?? ""} 
                  InputProps={{ endAdornment: <InputAdornment position="end">GB</InputAdornment> }}
              />
            } />
          </Stack>
          
          <Controller name="storage_gb" control={control} render={({ field }) =>
             <TextField fullWidth size="small" label="Min Local NVMe (Ephemeral)" type="number" required {...field} value={field.value ?? ""} 
                helperText="Local scratch disk only. Leave 0 for EBS-only."
                InputProps={{ endAdornment: <InputAdornment position="end">GB</InputAdornment> }}
             />
          } />

          <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mt: 1 }}>GPU ACCELERATION</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller name="gpu_count" control={control} render={({ field }) =>
              <TextField fullWidth size="small" label="GPU Count" type="number" {...field} value={field.value ?? ""} 
                InputProps={{ startAdornment: <InputAdornment position="start"><SpeedIcon fontSize="small" /></InputAdornment> }}
              />
            } />

            <Controller name="gpu_memory" control={control} render={({ field }) =>
              <TextField 
                fullWidth size="small" label="GPU Memory" type="number" {...field} value={field.value ?? ""} 
                disabled={isAzureSelected}
                helperText={gpuMemoryHelper}
                FormHelperTextProps={{ sx: { color: 'orange' } }} 
                InputProps={{ endAdornment: <InputAdornment position="end">GB</InputAdornment> }}
              />
            } />
          </Stack>

          <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mt: 1 }}>PLATFORM</Typography>
          <Stack direction="row" spacing={2}>
            <Controller name="cpu_architecture" control={control} render={({ field }) =>
              <TextField sx={{ flex: 1 }} select size="small" label="Arch" {...field} value={field.value ?? ""}>
                {ARCHITECTURES.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
              </TextField>
            } />

            <Controller name="operating_system" control={control} render={({ field }) =>
              <TextField 
                sx={{ flex: 1 }} select size="small" label="OS" required {...field} value={field.value ?? ""}
                helperText={osHelperText}
                FormHelperTextProps={{ sx: { color: 'orange' } }}
              >
                {availableOS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </TextField>
            } />
          </Stack>

          <Controller name="instance_family" control={control} render={({ field }) =>
            <TextField 
                fullWidth select size="small" label="Instance Family" {...field} value={field.value ?? ""}
                disabled={isGpuMode}
                InputProps={{ endAdornment: isGpuMode ? <InputAdornment position="end"><LockIcon fontSize="small" sx={{color: 'orange'}} /></InputAdornment> : null }}
            >
              {INSTANCE_FAMILIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
            </TextField>
          } />

          <Stack direction="row" spacing={2}>
            <Controller name="purchase_option" control={control} render={({ field }) =>
              <TextField fullWidth select size="small" label="Pricing Strategy" required {...field} value={field.value ?? ""}>
                {PURCHASE_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </TextField>
            } />

            <Controller name="tenancy" control={control} render={({ field }) =>
              <TextField fullWidth select size="small" label="Tenancy" {...field} value={field.value ?? ""}>
                {TENANCIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </TextField>
            } />
          </Stack>
          
          {/* --- NEW: RESERVATION TERM COLLAPSE --- */}
          <Collapse in={purchaseOption === "Reserved"}>
             <Box sx={{ mt: 2, p: 2, bgcolor: 'rgba(76, 175, 80, 0.08)', borderRadius: 1, border: '1px solid rgba(76, 175, 80, 0.3)' }}>
                <Typography variant="caption" color="success.main" fontWeight="bold" display="block" mb={1} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   <CalendarTodayIcon fontSize="small" /> RESERVATION DETAILS
                </Typography>
                
                <Controller name="reservation_term" control={control} render={({ field }) =>
                  <TextField 
                    fullWidth select size="small" label="Commitment Term" {...field} value={field.value ?? "Any"}
                    helperText="Select 'Any' to compare 1yr vs 3yr automatically."
                  >
                    {RESERVATION_TERMS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                  </TextField>
                } />
             </Box>
          </Collapse>
          {/* -------------------------------------- */}

          <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />

          <Box display="flex" flexWrap="wrap" gap={2} alignItems="center">
            <Controller name="horizontal_scaling" control={control} render={({ field }) =>
              <FormControlLabel 
                control={<Checkbox size="small" {...field} checked={field.value || false} sx={{color: 'gray'}} />} 
                label={
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Typography variant="body2">Horizontal Scaling</Typography>
                    <Tooltip title="Enables cluster calculation." arrow placement="top">
                        <HelpOutlineIcon sx={{ fontSize: 16, color: 'gray', cursor: 'help' }} />
                    </Tooltip>
                  </Box>
                } 
              />
            } />

            <Controller name="licenses" control={control} render={({ field }) =>
              <FormControlLabel control={<Checkbox size="small" {...field} checked={field.value || false} sx={{color: 'gray'}} />} label={<Typography variant="body2">Include Licenses</Typography>} />
            } />
          </Box>

          <Collapse in={isHorizontal}>
             <Box sx={{ bgcolor: 'rgba(255,255,255,0.05)', p: 2, borderRadius: 1, border: '1px dashed rgba(255,255,255,0.2)' }}>
                <Typography variant="caption" color="warning.main" fontWeight="bold" display="block" mb={1} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   <TrafficIcon fontSize="small" /> LOAD BALANCER TRAFFIC
                </Typography>
                <Controller name="estimated_monthly_traffic_gb" control={control} render={({ field }) =>
                  <TextField 
                    fullWidth size="small" label="Est. Monthly Traffic" placeholder="e.g. 50" type="number" 
                    helperText="Required to estimate Load Balancer data processing costs."
                    {...field} value={field.value ?? ""}
                    InputProps={{ endAdornment: <InputAdornment position="end">GB/Mo</InputAdornment> }}
                  />
                } />
             </Box>
          </Collapse>

        </Stack>
      </CardContent>
    </Card>
  );
}