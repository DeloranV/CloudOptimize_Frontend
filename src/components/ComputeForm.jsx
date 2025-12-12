import React from "react";
import { Controller } from "react-hook-form";
import {
  TextField, MenuItem, Typography, Divider,
  Card, CardContent, InputAdornment, Checkbox, FormControlLabel, Stack, Box, Tooltip
} from "@mui/material";

// Icons
import MemoryIcon from '@mui/icons-material/Memory';
import SpeedIcon from '@mui/icons-material/Speed';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

const PURCHASE_OPTIONS = ["OnDemand", "Reserved", "Spot"];
const ARCHITECTURES = [64, 32];
const INSTANCE_FAMILIES = ["Any", "General purpose", "Memory optimized", "Storage optimized", "Machine Learning ASIC Instances", "GPU instance"];
const TENANCIES = ["default", "dedicated", "host"];
const OPERATING_SYSTEMS = ["Linux", "Windows", "RHEL"];

export default function ComputeForm({ control }) {
  return (
    <Card elevation={5} sx={{ height: "100%", color: "white" }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
          <MemoryIcon color="primary" /> Compute Instance
        </Typography>
        
        <Divider sx={{ mb: 2, borderColor: "rgba(255,255,255,0.1)" }} />

        <Stack spacing={3}>
          
          {/* Row 1: Core Resources */}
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
             <TextField fullWidth size="small" label="Local Storage" type="number" required {...field} value={field.value ?? ""} 
                InputProps={{ endAdornment: <InputAdornment position="end">GB</InputAdornment> }}
             />
          } />

          {/* Row 2: GPU Configuration */}
          <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mt: 1 }}>GPU ACCELERATION</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller name="gpu_count" control={control} render={({ field }) =>
              <TextField fullWidth size="small" label="GPU Count" type="number" {...field} value={field.value ?? ""} 
                InputProps={{ startAdornment: <InputAdornment position="start"><SpeedIcon fontSize="small" /></InputAdornment> }}
              />
            } />

            <Controller name="gpu_memory" control={control} render={({ field }) =>
              <TextField fullWidth size="small" label="GPU Memory" type="number" {...field} value={field.value ?? ""} 
                InputProps={{ endAdornment: <InputAdornment position="end">GB</InputAdornment> }}
              />
            } />
          </Stack>

          {/* Row 3: System Specs */}
          <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mt: 1 }}>PLATFORM</Typography>
          <Stack direction="row" spacing={2}>
            <Controller name="cpu_architecture" control={control} render={({ field }) =>
              <TextField sx={{ flex: 1 }} select size="small" label="Arch" {...field} value={field.value ?? ""}>
                {ARCHITECTURES.map(o => <MenuItem key={`${o}-bit`} value={o}>{o}-bit</MenuItem>)}
              </TextField>
            } />

            <Controller name="operating_system" control={control} render={({ field }) =>
              <TextField sx={{ flex: 1 }} select size="small" label="OS" required {...field} value={field.value ?? ""}>
                {OPERATING_SYSTEMS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </TextField>
            } />
          </Stack>

          <Controller name="instance_family" control={control} render={({ field }) =>
            <TextField fullWidth select size="small" label="Instance Family" {...field} value={field.value ?? ""}>
              {INSTANCE_FAMILIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
            </TextField>
          } />

          {/* Row 4: Billing & Tenancy */}
          <Stack direction="row" spacing={2}>
            <Controller name="purchase_option" control={control} render={({ field }) =>
              <TextField fullWidth select size="small" label="Purchase Option" required {...field} value={field.value ?? ""}>
                {PURCHASE_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </TextField>
            } />

            <Controller name="tenancy" control={control} render={({ field }) =>
              <TextField fullWidth select size="small" label="Tenancy" {...field} value={field.value ?? ""}>
                {TENANCIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </TextField>
            } />
          </Stack>

          <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />

          {/* Row 5: Flags */}
          <Box display="flex" flexWrap="wrap" gap={2}>
            
            {/* HORIZONTAL SCALING WITH TOOLTIP */}
            <Controller name="horizontal_scaling" control={control} render={({ field }) =>
              <FormControlLabel 
                control={<Checkbox size="small" {...field} checked={field.value || false} sx={{color: 'gray'}} />} 
                label={
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Typography variant="body2">Horizontal Scaling</Typography>
                    <Tooltip title="Enables cluster calculation: considers multiple smaller instances to meet resource needs and includes Load Balancer costs in the summary." arrow placement="top">
                       <HelpOutlineIcon sx={{ fontSize: 16, color: 'gray', cursor: 'help' }} />
                    </Tooltip>
                  </Box>
                } 
              />
            } />

            <Controller name="licenses" control={control} render={({ field }) =>
              <FormControlLabel control={<Checkbox size="small" {...field} checked={field.value || false} sx={{color: 'gray'}} />} label={<Typography variant="body2">Include Licenses</Typography>} />
            } />
            <Controller name="ignore_free" control={control} render={({ field }) =>
              <FormControlLabel control={<Checkbox size="small" {...field} checked={field.value || false} sx={{color: 'gray'}} />} label={<Typography variant="body2">Ignore Free Tier</Typography>} />
            } />
          </Box>

        </Stack>
      </CardContent>
    </Card>
  );
}