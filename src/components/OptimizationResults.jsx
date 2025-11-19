import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { Paper, Typography, Box, Chip, Alert, LinearProgress } from "@mui/material";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import ErrorIcon from '@mui/icons-material/Error';
import { getJobStatus, getJobResult } from "../api";

// Helper to format currency nicely
const formatMoney = (val, unit) => {
  if (val === undefined || val === null) return "-";
  return `$${Number(val).toFixed(4)} / ${unit || "hr"}`;
};

export default function OptimizationResults({ jobId }) {
  
  // --- 1. Poll Status (Every 2 seconds) ---
  const statusQuery = useQuery({
    queryKey: ["jobStatus", jobId],
    queryFn: () => getJobStatus(jobId),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const s = query.state.data?.status;
      return (s === "completed" || s === "failed") ? false : 2000;
    }
  });

  const isCompleted = statusQuery.data?.status === "completed";
  const isFailed = statusQuery.data?.status === "failed";

  // --- 2. Fetch Results (Only when status is completed) ---
  const resultsQuery = useQuery({
    queryKey: ["jobResult", jobId],
    queryFn: () => getJobResult(jobId),
    enabled: isCompleted, 
  });

  // --- 3. Flatten Data for the Grid ---
  const rows = useMemo(() => {
    // 1. Get the array. Handle cases where API wraps it in { results: [...] }
    const rawData = resultsQuery.data?.results || resultsQuery.data;

    if (!rawData || !Array.isArray(rawData)) return [];

    return rawData.map((item, index) => {
      // --- FIX: Direct mapping for Flat JSON ---
      return {
        id: item.sku || index, // Use SKU as unique ID
        
        // Map fields directly from the root of the item
        instance_type: item.instance_type || "Unknown",
        operating_system: item.operating_system || "Linux",
        
        vcpu: item.vcpu || 0,
        memory_GB: item.memory_GB || 0,
        storage_GB: item.storage_GB || 0,
        
        gpu_count: item.gpu_count || 0,
        gpu_memory: item.gpu_memory || 0,
        
        price: item.price || 0,
        unit: item.unit || "Hrs"
      };
    });
  }, [resultsQuery.data]);

  // --- UI RENDER LOGIC ---

  if (!jobId) return (
    <Paper elevation={3} sx={{ p: 2, width: '100%' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} px={1}>
        <Box display="flex" alignItems="center" gap={1}>
          <CheckCircleIcon color="success" />
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Recommended Instances
          </Typography>
        </Box>
        <Chip label={`${rows.length} Options Found`} color="primary" variant="outlined" />
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={[
            { field: "instance_type", headerName: "Instance Type", width: 180, flex: 1 },
            { field: "vcpu", headerName: "vCPU", width: 100, type: 'number' },
            { field: "memory_GB", headerName: "RAM (GB)", width: 120, type: 'number' },
            { field: "storage_GB", headerName: "Storage", width: 130 },
            { 
              field: "gpu_info", 
              headerName: "GPU", 
              width: 140,
              renderCell: (p) => (p.row.gpu_count > 0 ? `${p.row.gpu_count}x ${p.row.gpu_memory}GB` : "-")
            },
            { field: "operating_system", headerName: "OS", width: 120 },
            { 
              field: "price", 
              headerName: "Est. Cost", 
              width: 160, 
              renderCell: (p) => (
                <Typography fontWeight="bold" color="primary.main">
                  {formatMoney(p.row.price, p.row.unit)}
                </Typography>
              ) 
            },
          ]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
            sorting: { sortModel: [{ field: 'price', sort: 'asc' }] },
          }}
          pageSizeOptions={[5, 10, 25]}
          slots={{ toolbar: GridToolbar }}
          density="comfortable"
          disableRowSelectionOnClick
        />
      </Box>
    </Paper>
  );

  // 1. Loading State
  if (statusQuery.isLoading || (!isCompleted && !isFailed)) {
    return (
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>Running Optimization Algorithm...</Typography>
        <Box sx={{ width: '60%', mx: 'auto', my: 2 }}>
          <LinearProgress />
        </Box>
        <Typography variant="caption" color="text.secondary">
          Job ID: {jobId} | Status: {statusQuery.data?.status || "Initializing"}
        </Typography>
      </Paper>
    );
  }

  // 2. Failed State
  if (isFailed || resultsQuery.isError) {
    return (
      <Alert severity="error" icon={<ErrorIcon />}>
        Optimization Failed. {resultsQuery.error?.message || "Please check backend logs."}
      </Alert>
    );
  }

  // 3. Empty Results State
  if (isCompleted && rows.length === 0) {
    return (
      <Alert severity="warning">
        Optimization completed, but no instances matched your criteria.
      </Alert>
    );
  }

  // 4. Success State (The Table)
  return (
    <Paper elevation={3} sx={{ p: 2, width: '100%' }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} px={1}>
        <Box display="flex" alignItems="center" gap={1}>
          <CheckCircleIcon color="success" />
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Recommended Instances
          </Typography>
        </Box>
        <Chip label={`${rows.length} Options Found`} color="primary" variant="outlined" />
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={[
            { field: "instance_type", headerName: "Instance Type", width: 180, flex: 1 },
            { field: "vcpu", headerName: "vCPU", width: 75, type: 'number' },
            { field: "memory_GB", headerName: "RAM (GB)", width: 90, type: 'number' },
            { field: "storage_GB", headerName: "Storage (GB)", width: 100 },
            { 
              field: "gpu_info", 
              headerName: "GPU", 
              width: 140,
              renderCell: (p) => (p.row.gpu_count > 0 ? `${p.row.gpu_count}x ${p.row.gpu_memory}GB` : "-")
            },
            { field: "operating_system", headerName: "OS", width: 120 },
            { 
              field: "price", 
              headerName: "Est. Cost", 
              width: 160, 
              renderCell: (p) => (
                <Typography fontWeight="bold" color="primary.main">
                  {formatMoney(p.row.price, p.row.unit)}
                </Typography>
              ) 
            },
          ]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
            sorting: { sortModel: [{ field: 'price', sort: 'asc' }] },
          }}
          pageSizeOptions={[5, 10, 25]}
          slots={{ toolbar: GridToolbar }}
          density="comfortable"
          disableRowSelectionOnClick
        />
      </Box>
    </Paper>
  );
}