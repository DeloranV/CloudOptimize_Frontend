import React, { useState } from "react";
import { Container, Box, Tab, Tabs, Paper, Alert, LinearProgress, Typography, Button } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import SKUDataGrid from "./components/SKUDataGrid";
import OptimizationForm from "./components/OptimizationForm";
import FullSolutionDetail from "./components/OptimizationDetails"; 
import { getJobStatus, getJobResult } from "./api"; 

// Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function App() {
  const [lastJobId, setLastJobId] = useState(null);
  const [tabIndex, setTabIndex] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const handleBackToForm = () => {
    setLastJobId(null); // Clear ID to reset to form view
  };

  // --- 1. STATUS QUERY ---
  const statusQuery = useQuery({
    queryKey: ["jobStatus", lastJobId],
    queryFn: () => getJobStatus(lastJobId),
    enabled: !!lastJobId,
    refetchInterval: (query) => {
        const data = query?.state?.data ?? query;
        if (!data) return 2000;
        if (data.status === "completed" || data.status === "failed") return false;
        return 2000;
    },
    refetchIntervalInBackground: true,
  });

  const currentStatus = statusQuery.data?.status;
  const isCompleted = currentStatus === "completed";
  const isFailed = currentStatus === "failed";
  const isRunning = !!lastJobId && !isCompleted && !isFailed;

  // --- 2. RESULTS QUERY ---
  const resultsQuery = useQuery({
    queryKey: ["jobResult", lastJobId],
    queryFn: () => getJobResult(lastJobId),
    enabled: isCompleted,
  });

  // --- 3. RENDER CONTENT BASED ON STATE ---
  const renderDashboardContent = () => {
    
    // SCREEN 2: LOADING (Replaces everything)
    if (isRunning) {
        return (
            <Paper elevation={3} sx={{ p: 8, textAlign: 'center', mt: 4, minHeight: '50vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <Typography variant="h5" gutterBottom sx={{ mb: 4 }}>
                    Running Optimization Algorithm...
                </Typography>
                <Box sx={{ width: '100%', maxWidth: 600, mb: 4 }}>
                    <LinearProgress sx={{ height: 10, borderRadius: 5 }} />
                </Box>
                <Typography variant="body1" color="text.secondary">
                    Job ID: {lastJobId}
                </Typography>
                <Typography variant="caption" sx={{ mt: 1, color: 'text.disabled' }}>
                   Status: {currentStatus || "Initializing..."}
                </Typography>
            </Paper>
        );
    }

    // SCREEN 3: RESULTS (Replaces everything)
    if (isCompleted && resultsQuery.data) {
        return (
            <FullSolutionDetail 
                data={resultsQuery.data} 
                jobId={lastJobId} 
                onBack={handleBackToForm} 
            />
        );
    }

    // ERROR STATE
    if (isFailed || (isCompleted && resultsQuery.isError)) {
        return (
            <Box mt={4}>
                 <Alert severity="error" sx={{ mb: 2 }}>
                    Optimization Failed. {statusQuery.error?.message || resultsQuery.error?.message || "Check backend logs."}
                </Alert>
                <Button startIcon={<ArrowBackIcon />} variant="outlined" onClick={handleBackToForm}>
                    Back to Form
                </Button>
            </Box>
        );
    }

    // SCREEN 1: FORM (Default)
    return (
        <OptimizationForm onJobCreated={setLastJobId} />
    );
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      
      {/* Top Navbar */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabIndex} onChange={handleTabChange}>
          <Tab label="Optimization Dashboard" />
          <Tab label="Browse Offers (Catalog)" />
        </Tabs>
      </Box>

      {/* Main Content Area */}
      {tabIndex === 0 && renderDashboardContent()}

      {tabIndex === 1 && (
        <Paper sx={{ pt: 5, p: 5 }} elevation={2}>
          <Typography variant="h6" gutterBottom>Global SKU Catalog</Typography>
          <SKUDataGrid />
        </Paper>
      )}

    </Container>
  );
}