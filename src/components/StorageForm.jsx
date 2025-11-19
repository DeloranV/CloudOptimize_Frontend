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
import DnsIcon from '@mui/icons-material/Dns';
import StorageIcon from '@mui/icons-material/Storage';

const VOLUME_TYPES_EBS = ["gp3", "gp2", "io1", "io2", "st1", "sc1"]
const STORAGE_CLASSES_S3 = ["STANDARD", "STANDARD_IA", "ONEZONE_IA", "GLACIER"];

export default function StorageForm({ control }) {
  const [enableEBS, setEnableEBS] = useState(false);
  const [enableS3, setEnableS3] = useState(false);

  return (
    <Card elevation={5}>
      <CardContent>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
          <MemoryIcon color="primary" /> Additional Instance Storage
        </Typography>
        <Grid container spacing={3}>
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
        </Grid>
      </CardContent>
    </Card>
  );
}