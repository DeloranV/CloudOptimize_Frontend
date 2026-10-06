import React from "react";
import { Controller } from "react-hook-form";
import {
  TextField, MenuItem, Typography, Divider,
  Card, CardContent, InputAdornment, Stack,
  ToggleButton, ToggleButtonGroup, Box, Slider
} from "@mui/material";

// Icons
import SettingsIcon from '@mui/icons-material/Settings';
import PublicIcon from '@mui/icons-material/Public';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const REGIONS = [
    "North America", "Europe", "Asia Pacific", "South America", "Middle East", "Africa"
];

const PROVIDER_ASSETS = {
  "AWS": "/aws-color.svg", 
  "Azure": "/Microsoft_Azure_Logo.svg",
};

export default function GeneralForm({ control }) {
  return (
    <Card elevation={5} sx={{ bgcolor: '#1e1e1e', color: 'white' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
          <SettingsIcon color="primary" /> General Requirements
        </Typography>
        
        <Divider sx={{ mb: 3, borderColor: "rgba(255,255,255,0.1)" }} />

        <Stack spacing={3}>
          
          {/* Provider Toggles */}
          <Box>
            <Typography variant="caption" color="#ccc" sx={{ mb: 1, display: 'block', fontWeight: 'bold' }}>
               TARGET CLOUD PROVIDERS
            </Typography>
            
            <Controller
                name="providers"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                <ToggleButtonGroup
                    value={field.value}
                    fullWidth
                    onChange={(e, newValues) => {
                        if (newValues.length > 0) field.onChange(newValues);
                    }}
                    aria-label="cloud providers"
                    sx={{ 
                        gap: 2, 
                        '& .MuiToggleButtonGroup-grouped': {
                            border: '1px solid rgba(255,255,255,0.15) !important',
                            borderRadius: '8px !important',
                            margin: '0 !important',
                        }
                    }}
                >
                    {["AWS", "Azure"].map((provider) => (
                        <ToggleButton 
                            key={provider}
                            value={provider}
                            sx={{
                                flex: 1, py: 1.5,
                                transition: 'all 0.2s',
                                bgcolor: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                                '&.Mui-selected': { 
                                    bgcolor: 'rgba(144, 202, 249, 0.16) !important', 
                                    borderColor: '#90caf9 !important',
                                    boxShadow: '0 0 8px rgba(144, 202, 249, 0.2)',
                                }
                            }}
                        >
                             <Box 
                                component="img" 
                                src={PROVIDER_ASSETS[provider]} 
                                alt={provider}
                                sx={{ height: provider === "AWS" ? 36 : 28, width: 'auto', display: 'block' }} 
                            />
                        </ToggleButton>
                    ))}
                </ToggleButtonGroup>
                )}
            />
          </Box>
          
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
            <Controller name="region" control={control} render={({ field }) =>
                <TextField 
                    fullWidth select size="small" label="Region" required {...field} value={field.value ?? ""}
                    InputProps={{ startAdornment: <InputAdornment position="start"><PublicIcon fontSize="small" sx={{ color: 'gray' }}/></InputAdornment> }}
                >
                    {REGIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
            } />

            <Controller name="budget" control={control} render={({ field }) =>
                <TextField 
                    fullWidth size="small" label="Monthly Budget Limit" type="number" required {...field} value={field.value ?? ""}
                    InputProps={{ startAdornment: <InputAdornment position="start"><AttachMoneyIcon fontSize="small" sx={{ color: 'gray' }}/></InputAdornment> }}
                />
            } />

            <Controller name="usage_hours" control={control} render={({ field }) =>
                <TextField 
                    fullWidth size="small" label="Usage (Hours/Month)" type="number" required {...field} value={field.value ?? 730}
                    helperText="730 = 100% Uptime"
                    InputProps={{ 
                        startAdornment: <InputAdornment position="start"><AccessTimeIcon fontSize="small" sx={{ color: 'gray' }}/></InputAdornment>,
                        endAdornment: <InputAdornment position="end">Hrs</InputAdornment>
                    }}
                />
            } />
          </Stack>

        </Stack>
      </CardContent>
    </Card>
  );
}