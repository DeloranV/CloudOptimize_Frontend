import React, { useState } from "react";
import { Container, Typography, Box, Tab, Tabs, Paper } from "@mui/material";
import ComputeForm from "./components/ComputeForm";
import SKUDataGrid from "./components/SKUDataGrid";
import CostChart from "./components/CostChart";
import { ToggleButton, ToggleButtonGroup } from '@mui/material'
// 1. Import the new component
import OptimizationResults from "./components/OptimizationResults";
import OptimizationForm from "./components/OptimizationForm";

export default function App() {
  const [lastJobId, setLastJobId] = useState(null);
  const [tabIndex, setTabIndex] = useState(0);
  const [providers, setProviders] = useState([]);

  const handleProviderChange = (event, newProviders) => {
    if (newProviders.length) setValue("providers", newProviders);
  };

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
        CloudOptimize
      </Typography>

      {/* Navigation Toggle */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3, }}>
        <Tabs value={tabIndex} onChange={handleTabChange} aria-label="app-navigation">
          <Tab label="Optimization Dashboard" />
          <Tab label="Browse Offers (Catalog)" />
        </Tabs>
      </Box>

      {/* --- PROVIDERS --- */}

      <Box marginBottom={3} justifySelf="center">
        <ToggleButtonGroup
          value={providers || []} // FIX: Ensure never undefined
          onChange={handleProviderChange}
          aria-label="cloud providers"
          color="primary"
          size="medium"
        >
          <ToggleButton value="aws">AWS</ToggleButton>
          <ToggleButton value="azure">Azure</ToggleButton>
          <ToggleButton value="gcp">GCP</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {tabIndex === 0 && (
        // 2. Change this outer Box to 'column' so we can stack Top Section on top of Results
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <Box sx={{ display: "flex", flexDirection: {xs: "column", md: "row"}, gap: 3 }}>
          <Box flex={1}>
          <OptimizationForm providers_selected={providers} onJobCreated={(jobId) => setLastJobId(jobId)} />
            </Box>
            <Box sx={{ flex: 1, height: "100%" }}>
              <OptimizationResults jobId={lastJobId} />
            
          </Box>
          
        </Box>
        <Box sx={{ flex: 1 }}>
              <Paper sx={{ p: 3, height: '100%' }} elevation={3}>
                <Typography variant="h6" gutterBottom>Cost Timeline</Typography>
                <CostChart jobId={lastJobId} />
              </Paper>
            </Box>
        </Box>
      )}

      {tabIndex === 1 && (
        <Paper sx={{ p: 3 }} elevation={2}>
          <Typography variant="h6" gutterBottom>Global SKU Catalog</Typography>
          <SKUDataGrid />
        </Paper>
      )}
    </Container>
  );
}