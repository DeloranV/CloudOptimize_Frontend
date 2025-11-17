import React, { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
// FIX 1: Import keepPreviousData helper for v5 pagination
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { fetchSKUs } from "../api";
import { Box, TextField, Button } from "@mui/material";

export default function SKUDataGrid() {
  const [page, setPage] = useState(1);
  const [perPage] = useState(25);
  const [filter, setFilter] = useState("");

  // FIX 2: Converted to Object Syntax
  const { data, isLoading } = useQuery({
    queryKey: ["skus", page, filter],
    queryFn: () => fetchSKUs({ page, per_page: perPage, service: "ec2", region: "us-east-1" }),
    // FIX 3: 'keepPreviousData: true' is deprecated. Use this instead:
    placeholderData: keepPreviousData, 
    staleTime: 1000 * 60 * 5
  });

  const columns = [
    { field: "sku", headerName: "SKU", width: 250 },
    { field: "instance_type", headerName: "Instance type", width: 160 },
    { field: "vcpu", headerName: "vCPU", width: 90 },
    { field: "memory_GB", headerName: "RAM (GB)", width: 110 },
    { field: "storage_GB", headerName: "Local storage (GB)", width: 150 },
    { field: "price", headerName: "Price (USD/mo)", width: 140 }
  ];

  // adapt to expected server shape; fallback to mock
  const rows = (data?.items || []).map((r) => ({
    id: r.sku,
    sku: r.sku,
    instance_type: r.instance_type || r.instanceType || r.instance_type,
    vcpu: r.vcpu,
    memory_GB: r.memory_GB,
    storage_GB: r.storage_GB,
    price: r.price?.toFixed ? Number(r.price).toFixed(2) : r.price
  }));

  return (
    <Box sx={{ height: 520 }}>
      <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
        <TextField 
          size="small" 
          placeholder="Filter SKU..." 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)} 
        />
        <Button onClick={() => setPage(1)} variant="outlined">Apply</Button>
      </Box>

      <DataGrid
        rows={rows}
        columns={columns}
        // Note: For newer MUI DataGrid versions, use paginationModel instead of pageSize
        initialState={{
          pagination: { paginationModel: { pageSize: perPage } },
        }}
        pageSizeOptions={[25]} 
        loading={isLoading}
        // Note: If doing server-side pagination, you usually need:
        // paginationMode="server"
        // rowCount={data?.total || 0}
        onPaginationModelChange={(model) => setPage(model.page + 1)}
      />
    </Box>
  );
}