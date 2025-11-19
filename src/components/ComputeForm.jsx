import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  TextField, Button, MenuItem, Grid, Typography, Divider, 
  Box, Card, CardContent, Switch, FormControlLabel, 
  ToggleButton, ToggleButtonGroup, Collapse, InputAdornment,
  Alert, Checkbox
} from "@mui/material";

// Icons
import MemoryIcon from '@mui/icons-material/Memory';

const PURCHASE_OPTIONS = ["OnDemand", "Reserved", "Spot"];
const ARCHITECTURES = ["x86_64", "arm64", "i386"];
const PRODUCT_FAMILIES = ["General Purpose", "Compute Optimized", "Memory Optimized", "Storage Optimized", "FPGA", "GPU instance"];
const TENANCIES = ["default", "dedicated", "host"];
const OPERATING_SYSTEMS = [
  { id: 1, label: "Linux/UNIX" },
  { id: 2, label: "Windows" },
  { id: 3, label: "RHEL" }
];

export default function ComputeForm({ control }) {
  return (
    <Card elevation={5}>
      <CardContent>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', paddingBottom: "15px" }}>
          <MemoryIcon color="primary"/> Compute Instance
        </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}><Divider /></Grid>
            {/* Note on logic below: value={field.value ?? ""} ensures React never sees 'undefined' */}
            <Grid item xs={4} maxWidth={"100px"}>
              <Controller name="vcpu_amount" control={control} render={({ field }) => 
                <TextField size="small" label="vCPU Count" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>

            <Grid item xs={4}  maxWidth={"100px"}>
              <Controller name="memory_gb" control={control} render={({ field }) => 
                <TextField size="small" label="RAM (GB)" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>

            <Grid item xs={4} maxWidth={"100px"}>
              <Controller name="storage_gb" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="Local Storage (GB)" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>

            <Grid item xs={6} maxWidth={"100px"}>
              <Controller name="gpu_count" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="GPU Count" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>

            <Grid item xs={6} maxWidth={"100px"}>
              <Controller name="gpu_memory" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="GPU Memory (GB)" type="number" {...field} value={field.value ?? ""} />
              } />
            </Grid>

            <Grid item xs={6} md={3} maxWidth={"100px"}>
              <Controller name="cpu_architecture" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="Architecture" {...field} value={field.value ?? ""}>
                  {ARCHITECTURES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
              } />
            </Grid>

            <Grid item xs={6} md={3} maxWidth={"200px"}>
               <Controller name="product_family" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="Product Family" {...field} value={field.value ?? ""}>
                  {PRODUCT_FAMILIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
              } />
            </Grid>

            <Grid item xs={6} md={3} maxWidth={"200px"}>
              <Controller name="operating_system" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="OS" {...field} value={field.value ?? ""}>
                  {OPERATING_SYSTEMS.map(o => <MenuItem key={o.id} value={o.id}>{o.label}</MenuItem>)}
                </TextField>
              } />
            </Grid>

            <Grid item xs={6} md={3} maxWidth={"200px"}>
              <Controller name="instance_family" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="Instance Family" placeholder="e.g. m5" {...field} value={field.value ?? ""} />
              } />
            </Grid>
            
             <Grid item xs={6} md={3} maxWidth={"200px"}>
               <Controller name="purchase_option" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="Purchase Option" {...field} value={field.value ?? ""}>
                  {PURCHASE_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
              } />
            </Grid>

            <Grid item xs={6} md={3} maxWidth={"100px"}>
               <Controller name="tenancy" control={control} render={({ field }) => 
                <TextField select fullWidth size="small" label="Tenancy" {...field} value={field.value ?? ""}>
                  {TENANCIES.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
              } />
            </Grid>

            <Grid item xs={12} md={6} maxWidth={"100px"}>
              <Controller name="budget" control={control} render={({ field }) => 
                <TextField fullWidth size="small" label="Budget Limit" type="number" 
                  InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }} 
                  {...field} 
                  value={field.value ?? ""}
                />
              } />
            </Grid>
            </Grid>

            {/* For Switches, we use checked={field.value} instead of value */}
             <Grid item sx={{ display: 'flex', gap: 3, flexWrap: "nowrap", flexDirection: "row", mt: "25px" }}>
              <Controller name="horizontal_scaling" control={control} render={({ field }) => 
                <FormControlLabel control={<Checkbox {...field} checked={field.value || false} />} label="Horizontal Scaling" />
              } />
              <Controller name="licenses" control={control} render={({ field }) => 
                <FormControlLabel control={<Checkbox {...field} checked={field.value || false} />} label="Include Licenses" />
              } />
              <Controller name="ignore_free" control={control} render={({ field }) => 
                <FormControlLabel control={<Checkbox {...field} checked={field.value || false} />} label="Ignore Free Tier" />
              } />
            </Grid>
      </CardContent>
    </Card>
  );
}