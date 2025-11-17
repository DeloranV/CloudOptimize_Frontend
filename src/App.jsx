import React, { useState } from "react";
import { Container, Typography, Box, Tab, Tabs, Paper } from "@mui/material";
import OptimizeForm from "./components/OptimizeForm";
import SKUDataGrid from "./components/SKUDataGrid";
import CostChart from "./components/CostChart";
// 1. Import the new component
import OptimizationResults from "./components/OptimizationResults";

export default function App() {
  const [lastJobId, setLastJobId] = useState(null);
  const [tabIndex, setTabIndex] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
        CloudOptimize
      </Typography>

      {/* Navigation Toggle */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabIndex} onChange={handleTabChange} aria-label="app-navigation">
          <Tab label="Optimization Dashboard" />
          <Tab label="Browse Offers (Catalog)" />
        </Tabs>
      </Box>

      {/* TAB 0: OPTIMIZATION VIEW */}
      {tabIndex === 0 && (
        // 2. Change this outer Box to 'column' so we can stack Top Section on top of Results
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          
          {/* --- TOP SECTION: Form (Left) + Chart (Right) --- */}
          <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 3 }}>
            
            {/* Left Side: Input Form */}
            <Box sx={{ flex: 1, minWidth: { md: "400px" } }}>
               <OptimizeForm onJobCreated={(jobId) => setLastJobId(jobId)} />
               
               {lastJobId && (
                 <Paper sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5' }} variant="outlined">
                   <Typography variant="caption" color="text.secondary">
                     Active Job ID: {lastJobId}
                   </Typography>
                 </Paper>
               )}
            </Box>

            {/* Right Side: Chart */}
            <Box sx={{ flex: 2 }}>
              <Paper sx={{ p: 3, height: '100%' }} elevation={2}>
                <Typography variant="h6" gutterBottom>Cost Timeline</Typography>
                <CostChart jobId={lastJobId} />
              </Paper>
            </Box>
          </Box>

          {/* --- BOTTOM SECTION: Results Table --- */}
          {/* 3. Place the results here, full width */}
          {lastJobId && (
             <OptimizationResults jobId={lastJobId} />
          )}

        </Box>
      )}

      {/* TAB 1: SKU CATALOG VIEW */}
      {tabIndex === 1 && (
        <Paper sx={{ p: 3 }} elevation={2}>
          <Typography variant="h6" gutterBottom>Global SKU Catalog</Typography>
          <SKUDataGrid />
        </Paper>
      )}
    </Container>
  );
}