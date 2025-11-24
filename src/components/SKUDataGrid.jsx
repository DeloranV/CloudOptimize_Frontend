import React, { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { fetchEC2 } from "../api";
import { Box, TextField, Button, Select, MenuItem, InputLabel } from "@mui/material";

// Move columns outside to prevent re-calculation on every render
const columns = [
  { field: "sku", headerName: "SKU", width: 250 },
  { field: "instance_type", headerName: "Instance type", width: 160 },
  { field: "vcpu", headerName: "vCPU", width: 90 },
  { field: "memory_GB", headerName: "RAM (GB)", width: 110 },
  { field: "storage_GB", headerName: "Local storage (GB)", width: 150 },
  { field: "price", headerName: "Price (USD/mo)", width: 140 },
];

export default function SKUDataGrid() {
  // 1. State: Manage Page and PageSize together (MUI uses 0-based index)
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const [service, setService] = useState("ec2");

  // 2. Query: Fetch data
  const { data, isLoading } = useQuery({
    queryKey: ["skus", paginationModel.page, paginationModel.pageSize, service],
    queryFn: () => {
      if (service == "ec2") {
        return fetchEC2({
          // FIXED: Direct mapping (0-based UI -> 0-based API)
          page: paginationModel.page,
          per_page: paginationModel.pageSize,
          service: service,
          region: "us-east-1",
        })
      }
      else if (service == "ebs") {
        console.log("not implemented")
      }
    },
    staleTime: 5000,
  });


  const safeData = data || {};

  // Access the 'items' array inside the response
  const rows = (safeData.items || []).map((r) => ({
    sku: r.sku,
    instance_type: r.instance_type,
    vcpu: r.vcpu,
    memory_GB: r.memory_GB,
    storage_GB: r.storage_GB,
    price: r.price,
  }));

  // Access the 'total' number sibling to items
  const totalRowCount = safeData.total || 0;

  // Debugging to prove it works
  console.log("Rows Length:", rows.length); // Should be 10
  console.log("Total Count:", totalRowCount); // Should be > 10 (e.g., 500)

  // ... inside component
  console.log("RAW API DATA:", data);
  console.log("Is Loading:", isLoading);
  console.log("Row Count:", data?.total);
  // ... return

  return (
    <Box sx={{ height: 520, width: "100%" }}>
      <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
        <TextField
          size="small"
          placeholder="Filter SKU..."
        />
        <Button
          // Reset to page 0 when filtering, so we don't filter while on page 10
          onClick={() => setPaginationModel((prev) => ({ ...prev, page: 0 }))}
          variant="outlined"
        >
          Apply
        </Button>

        <InputLabel id="service-type-select-label">Service type</InputLabel>
        <Select
          labelId="service-type-select-label"
          id="service-type-select"
          value={service}
          label="Service"
          onChange={(event) => {setService(event.target.value); console.log(event.target.value)}} //}
        >
          <MenuItem value={"ec2"}>EC2</MenuItem>
          <MenuItem value={"ebs"}>EBS</MenuItem>
        </Select>
      </Box>

      <DataGrid
        getRowId={(row) => row.sku}
        rows={rows}
        columns={columns}
        loading={isLoading}

        // Server-side configs
        paginationMode="server"
        rowCount={totalRowCount}

        // Two-way binding
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}

        pageSizeOptions={[10]}
      />
    </Box>
  );
}