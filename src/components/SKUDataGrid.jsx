import React, { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { fetchEBS, fetchEC2 } from "../api";
import { Box, TextField, Button, Select, MenuItem, InputLabel, FormControl } from "@mui/material";
import NumberField from './NumberField.tsx';


// Move columns outside to prevent re-calculation on every render
const ec2_columns = [
  { field: "sku", headerName: "SKU", width: 250 },
  { field: "instance_type", headerName: "Instance type", width: 160 },
  { field: "vcpu", headerName: "vCPU", width: 90 },
  { field: "memory_GB", headerName: "RAM (GB)", width: 110 },
  { field: "storage_GB", headerName: "Local storage (GB)", width: 150 },
  { field: "price", headerName: "Price (USD/mo)", width: 140 },
];

const ebs_columns = [
  { field: "sku", headerName: "SKU", width: 250 },
  { field: "storage_media", headerName: "Storage Media" },
  { field: "volume_type", headerName: "Volume Type" },
  { field: "max_volume_size", headerName: "Max Volume Size" },
  { field: "max_iops_volume", headerName: "Max IOPS Volume" },
  { field: "max_throughput_volume", headerName: "Max Throughput Volume" },
  { field: "price", headerName: "Price" }
]

export default function SKUDataGrid() {
  // 1. State: Manage Page and PageSize together (MUI uses 0-based index)
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const [provider, setProvider] = useState("Any");
  const [service, setService] = useState("ec2");
  const [region, setRegion] = useState("us-east-1");
  const [instanceFamily, setInstanceFamily] = useState("Any");
  const [tenancy, setTenancy] = useState("Any");
  const [operatingSystem, setOperatingSystem] = useState("Any");
  const [purchaseOption, setPurchaseOption] = useState("Any");

  const [storageMedia, setStorageMedia] = useState("Any");
  const [volumeType, setVolumeType] = useState("Any");

  // 2. Query: Fetch data
  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      "skus",
      paginationModel.page,
      paginationModel.pageSize,
      service,
      region,
      instanceFamily,
      tenancy,
      operatingSystem,
      purchaseOption,
      storageMedia,
      volumeType
    ],
    queryFn: () => {
      if (service == "ec2") {
        return fetchEC2({
          // FIXED: Direct mapping (0-based UI -> 0-based API)
          page: paginationModel.page,
          per_page: paginationModel.pageSize,
          service: service,
          region: region,
          instanceFamily: instanceFamily,
          tenancy: tenancy,
          operatingSystem: operatingSystem,
          purchaseOption: purchaseOption
        })
      }
      else if (service == "ebs") {
        return fetchEBS({
          page: page,
          region: region,
          storageMedia: storageMedia,
          volumeType: volumeType
        })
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

  const totalRowCount = safeData.total || 0;

  return (
    <Box sx={{ height: 520, width: "100%" }}>
      <Box sx={{ display: "flex", gap: 3, mb: 1 }}>
        <FormControl fullWidth>
          <InputLabel id="provider-select-label">Provider</InputLabel>
          <Select 
            id="provider-select"
            value={provider}
            label="Provider"
            onChange={(event) => { setProvider(event.target.value); }} //}
          >
            <MenuItem value={"Any"}>Any</MenuItem>
            <MenuItem value={"aws"}>AWS</MenuItem>
            <MenuItem value={"azure"}>Azure</MenuItem>
            <MenuItem value={"gcp"}>GCP</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth>
          <InputLabel id="region-select-label">Region</InputLabel>
          <Select 
            id="region-select"
            value={region}
            label="Region"
            onChange={(event) => { setRegion(event.target.value); }} //}
          >
            <MenuItem value={"us-east-1"}>us-east-1</MenuItem>
            <MenuItem value={"us-east-2"}>us-east-2</MenuItem>
            <MenuItem value={"us-west-1"}>us-west-1</MenuItem>
            <MenuItem value={"us-west-2"}>us-west-2</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth>
          <InputLabel id="service-type-select">Service type</InputLabel>
          <Select
            id="service-type-select"
            value={service}
            label="Service"
            onChange={(event) => { setService(event.target.value); }} //}
          >
            <MenuItem value={"ec2"}>EC2</MenuItem>
            <MenuItem value={"ebs"}>EBS</MenuItem>
          </Select>
        </FormControl>


        {service == "ec2" && (
          <FormControl fullWidth>
            <InputLabel id="instance-family-label">Instance family</InputLabel>
            <Select
              
              labelId="test"
              id="instance-family-select"
              value={instanceFamily}
              label="InstanceFamily"
              onChange={(event) => { setInstanceFamily(event.target.value); }} //}
            >
              <MenuItem value={"Any"}>Any</MenuItem>
              <MenuItem value={"Compute Instance"}>Compute Instance</MenuItem>
              <MenuItem value={"Storage Optimized"}>Storage Optimized</MenuItem>
              <MenuItem value={"General purpose"}>General purpose</MenuItem>
              <MenuItem value={"Memory optimized"}>Memory optimized</MenuItem>
              <MenuItem value={"Machine Learning ASIC Instances"}>Machine Learning ASIC Instances</MenuItem>
              <MenuItem value={"GPU instance"}>GPU instance</MenuItem>
            </Select>
          </FormControl>

        )}

        {service == "ec2" && (
          <FormControl fullWidth>
            <InputLabel id="tenancy-label">Tenancy</InputLabel>
            <Select
              id="tenancy-select"
              value={tenancy}
              label="tenancy"
              onChange={(event) => { setTenancy(event.target.value); }} //}
            >
              <MenuItem value={"Any"}>Any</MenuItem>
              <MenuItem value={"Shared"}>Shared</MenuItem>
              <MenuItem value={"Dedicated"}>Dedicated</MenuItem>
            </Select>
          </FormControl>

        )}

        {service == "ec2" && (
          <FormControl fullWidth>
            <InputLabel id="os-label">Operating system</InputLabel>
            <Select
              id="os-select"
              value={operatingSystem}
              label="operatingSystem"
              onChange={(event) => { setOperatingSystem(event.target.value); }} //}
            >
              <MenuItem value={"Any"}>Any</MenuItem>
              <MenuItem value={"Linux"}>Linux</MenuItem>
              <MenuItem value={"RHEL"}>RHEL</MenuItem>
              <MenuItem value={"Red Hat Enterprise Linux with HA"}>Red Hat Enterprise Linux with HA</MenuItem>
              <MenuItem value={"Windows"}>Windows</MenuItem>
              <MenuItem value={"Ubuntu Pro"}>Ubuntu Pro</MenuItem>
              <MenuItem value={"SUSE"}>SUSE</MenuItem>
            </Select>
          </FormControl>

        )}

        {service == "ec2" && (
          <FormControl fullWidth>
            <InputLabel id="purchase-option-label">Purchase option</InputLabel>
            <Select
              id="purchase-option"
              value={purchaseOption}
              label="purchaseOption"
              onChange={(event) => { setPurchaseOption(event.target.value); }} //}
            >
              <MenuItem value={"Any"}>Any</MenuItem>
              <MenuItem value={"OnDemand"}>On-Demand</MenuItem>
              <MenuItem value={"Reserved"}>Reserved</MenuItem>
            </Select>
          </FormControl>

        )}

        {service == "ebs" && (
          <FormControl fullWidth>
            <InputLabel id="storage-media-label">Storage media</InputLabel>
            <Select
              id="storage-media"
              value={storageMedia}
              label="storageMedia"
              onChange={(event) => { setStorageMedia(event.target.value); }} //}
            >
              <MenuItem value={"Any"}>Any</MenuItem>
              <MenuItem value={"SSD-backed"}>SSD-backed</MenuItem>
              <MenuItem value={"HDD-backed"}>HDD-backed</MenuItem>
            </Select>
          </FormControl>

        )}

        {service == "ebs" && (
          <FormControl fullWidth>
            <InputLabel id="volume-type-label">Volume type</InputLabel>
            <Select
              id="volume-type"
              value={volumeType}
              label="volumeType"
              onChange={(event) => { setVolumeType(event.target.value); }} //}
            >
              <MenuItem value={"Any"}>Any</MenuItem>
              <MenuItem value={"Provisioned IOPS"}>Provisioned IOPS</MenuItem>
              <MenuItem value={"General Purpose"}>General Purpose</MenuItem>
              <MenuItem value={"Throughput Optimized HDD"}>Throughput Optimized HDD</MenuItem>
              <MenuItem value={"Cold HDD"}>Cold HDD</MenuItem>
              <MenuItem value={"Magnetic"}>Magnetic</MenuItem>
            </Select>
          </FormControl>

        )}

      </Box>
      <DataGrid
        getRowId={(row) => row.sku}
        rows={rows}
        columns={service == "ec2" ? ec2_columns : ebs_columns}
        loading={isFetching}

        // Server-side configs
        paginationMode="server"
        rowCount={totalRowCount}
        hideFooterPagination={true}

        // Two-way binding
        paginationModel={paginationModel}
        onPaginationModelChange={(model, details) => { if (!isFetching) { return setPaginationModel(model) } }}

        pageSizeOptions={[10]}
      />
      <Box pt={"10px"} justifySelf={"end"}>
        <NumberField
          label="Page"
          min={0}
          max={Math.ceil(totalRowCount / 10) - 1}
          defaultValue={0}
          value={paginationModel.page}
          onValueCommitted={(value) => setPaginationModel({ page: value, pageSize: 10 })}
        >
        </NumberField>
      </Box>
    </Box>
  );
}