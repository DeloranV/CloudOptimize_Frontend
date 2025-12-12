import React, { useState } from "react";
import { Controller } from "react-hook-form";
import {
  TextField, MenuItem, Typography, Divider,
  Box, Card, CardContent, Switch, Collapse, Stack, InputAdornment
} from "@mui/material";

// Icons
import StorageIcon from '@mui/icons-material/Storage';

const VOLUME_TYPES_EBS = ["gp3", "gp2", "io1", "io2", "st1", "sc1"]

export default function StorageForm({ control }) {
  const [enableEBS, setEnableEBS] = useState(false);

  return (
    <Card elevation={5} sx={{ height: "fit-content" }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                <StorageIcon color={enableEBS ? "primary" : "disabled"} /> Storage
            </Typography>
            <Switch size="small" checked={enableEBS} onChange={(e) => setEnableEBS(e.target.checked)} />
        </Box>
        
        <Typography variant="caption" color="text.secondary">
            Additional Block Storage (EBS)
        </Typography>

        <Collapse in={enableEBS}>
            <Divider sx={{ my: 2 }} />
            <Stack spacing={3}>
                
                <Stack direction="row" spacing={2}>
                    <Controller name="ebs_volume_type" control={control} render={({ field }) =>
                        <TextField fullWidth select size="small" label="Type" {...field} value={field.value ?? ""}>
                            {VOLUME_TYPES_EBS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                        </TextField>
                    } />
                    <Controller name="ebs_storage_media" control={control} render={({ field }) =>
                        <TextField fullWidth select size="small" label="Media" {...field} value={field.value ?? ""}>
                            <MenuItem value="SSD">SSD</MenuItem>
                            <MenuItem value="HDD">HDD</MenuItem>
                        </TextField>
                    } />
                </Stack>

                <Controller name="ebs_max_volume_size" control={control} render={({ field }) =>
                    <TextField fullWidth size="small" label="Volume Size" type="number" {...field} value={field.value ?? ""} 
                        InputProps={{ endAdornment: <InputAdornment position="end">GB</InputAdornment> }}
                    />
                } />

                <Stack direction="row" spacing={2}>
                    <Controller name="ebs_max_iops_volume" control={control} render={({ field }) =>
                        <TextField fullWidth size="small" label="Max IOPS" type="number" {...field} value={field.value ?? ""} />
                    } />
                    <Controller name="ebs_max_throughput_volume" control={control} render={({ field }) =>
                        <TextField fullWidth size="small" label="Throughput" type="number" {...field} value={field.value ?? ""} 
                             InputProps={{ endAdornment: <InputAdornment position="end">MB/s</InputAdornment> }}
                        />
                    } />
                </Stack>

            </Stack>
        </Collapse>
      </CardContent>
    </Card>
  );
}