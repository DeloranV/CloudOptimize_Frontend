import React from "react";
import { Controller } from "react-hook-form";
import {
  TextField, MenuItem, Typography, Divider,
  Card, CardContent, InputAdornment, Stack,
  ToggleButton, ToggleButtonGroup, Box
} from "@mui/material";

// Icons
import SettingsIcon from '@mui/icons-material/Settings';
import PublicIcon from '@mui/icons-material/Public';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

const REGIONS = [
    "North America", 
    "Europe", 
    "Asia Pacific", 
    "South America", 
    "Middle East",
    "Africa"
];

const PROVIDER_ASSETS = {
  "AWS": "/public/aws-color.svg", 
  "Azure": "/public/Microsoft_Azure_Logo.svg",
};

export default function GeneralForm({ control }) {
  return (
    <Card elevation={5}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
          <SettingsIcon color="primary" /> General Requirements
        </Typography>
        
        <Divider sx={{ mb: 3, borderColor: "rgba(255,255,255,0.1)" }} />

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center">
          
          {/* Provider Toggles */}
          <Box sx={{ minWidth: 250, flex: 1 }}>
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
                        // Isolate buttons visually (make them look like separate cards)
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
                                flex: 1,
                                py: 1.5,
                                transition: 'all 0.2s',
                                bgcolor: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                                
                                // Unified Selected State (Primary Blue)
                                '&.Mui-selected': { 
                                    bgcolor: 'rgba(144, 202, 249, 0.16) !important', 
                                    borderColor: '#90caf9 !important',
                                    boxShadow: '0 0 8px rgba(144, 202, 249, 0.2)',
                                    '&:hover': {
                                        bgcolor: 'rgba(144, 202, 249, 0.25) !important', 
                                    }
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

          <Controller name="region" control={control} render={({ field }) =>
            <TextField 
                fullWidth select size="small" label="Region" required {...field} value={field.value ?? ""}
                sx={{ flex: 1 }}
                InputProps={{
                    startAdornment: <InputAdornment position="start"><PublicIcon fontSize="small" sx={{ color: 'gray' }}/></InputAdornment>,
                }}
            >
                {REGIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
            </TextField>
          } />

          <Controller name="budget" control={control} render={({ field }) =>
            <TextField 
                fullWidth size="small" label="Budget Limit" type="number" required {...field} value={field.value ?? ""}
                sx={{ flex: 1 }}
                InputProps={{
                    startAdornment: <InputAdornment position="start"><AttachMoneyIcon fontSize="small" sx={{ color: 'gray' }}/></InputAdornment>,
                }}
            />
          } />

        </Stack>
      </CardContent>
    </Card>
  );
}