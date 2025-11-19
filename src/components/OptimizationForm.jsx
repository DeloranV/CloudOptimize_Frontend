import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
    TextField, Button, MenuItem, Grid, Typography, Divider,
    Box, Card, CardContent, Switch, FormControlLabel,
    ToggleButton, ToggleButtonGroup, Collapse, InputAdornment,
    Alert, Checkbox, Paper
} from "@mui/material";
import ComputeForm from "./ComputeForm";
import StorageForm from "./StorageForm";
import { useMutation } from "@tanstack/react-query";
import { postOptimize } from "../api";

// Icons
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function OptimizationForm({ onJobCreated, providers_selected }) {
    const { control, handleSubmit, setValue, watch } = useForm({
        mode: "onChange", // helps validation
        defaultValues: {
            // --- CORE (EC2) ---
            // Rule: NEVER leave these undefined. Use "" or null.
            providers: ["aws"],
            budget: 1000,
            unit_type: "Hrs",
            purchase_option: "OnDemand",

            // Flags
            ignore_free: false,
            horizontal_scaling: false,
            licenses: false,

            // Capacity Specs
            vcpu_amount: 2,
            memory_gb: 4,
            storage_gb: 30,
            gpu_count: 0,
            gpu_memory: 0,

            // Instance Attributes
            cpu_architecture: "x86_64",
            product_family: "General Purpose",
            instance_family: "",
            tenancy: "default",
            operating_system: 1,

            // --- NESTED (EBS) ---
            ebs_storage_media: "SSD",
            ebs_volume_type: "gp3",
            ebs_max_volume_size: 100,
            ebs_max_iops_volume: 3000,
            ebs_max_throughput_volume: 125,
            ebs_usage_type: "General",

            // --- NESTED (S3) ---
            s3_storage_class: "STANDARD",
            s3_volume_type: "Standard",
            s3_usage_type: "General",
            s3_durability: "99.999999999%"
        }
    });

    const providers = watch("providers");
    const mutation = useMutation({
        mutationFn: (data) => postOptimize(data)
    });

    const onSubmit = async (formData) => {
        const payload = {
            budget: Number(formData.budget),
            unit_type: formData.unit_type,
            purchase_option: formData.purchase_option,
            ignore_free: formData.ignore_free,
            horizontal_scaling: formData.horizontal_scaling,
            vcpu_amount: Number(formData.vcpu_amount),
            memory_gb: Number(formData.memory_gb),
            storage_gb: Number(formData.storage_gb),
            gpu_count: Number(formData.gpu_count),
            gpu_memory: Number(formData.gpu_memory),

            // Convert empty strings to null for the API
            cpu_architecture: formData.cpu_architecture || null,
            product_family: formData.product_family || null,
            instance_family: formData.instance_family || null,
            tenancy: formData.tenancy || null,
            operating_system: formData.operating_system ? Number(formData.operating_system) : null,

            licenses: formData.licenses,
            providers: formData.providers,

            ebs_args: enableEBS ? {
                storage_media: formData.ebs_storage_media,
                volume_type: formData.ebs_volume_type,
                max_volume_size: Number(formData.ebs_max_volume_size),
                max_iops_volume: Number(formData.ebs_max_iops_volume),
                max_throughput_volume: Number(formData.ebs_max_throughput_volume),
                usage_type: formData.ebs_usage_type,
            } : null,

            s3_args: enableS3 ? {
                storage_class: formData.s3_storage_class,
                volume_type: formData.s3_volume_type,
                usage_type: formData.s3_usage_type,
                durability: formData.s3_durability
            } : null
        };

        try {
            const res = await mutation.mutateAsync(payload);
            if (res?.job_id || res?.id) onJobCreated?.(res.job_id || res.id);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <Card elevation={3}>
            <CardContent>
                {mutation.isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        Error: {mutation.error.message}
                    </Alert>
                )}
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Box display={"flex"} flexDirection={"column"} gap={3}>
                    <ComputeForm control={control} />
                    <StorageForm control={control} />
                    <Button 
                type="submit" 
                variant="contained" 
                fullWidth 
                size="large"
                disabled={mutation.isPending}
                startIcon={mutation.isPending ? null : <CloudUploadIcon />}
              >
                {mutation.isPending ? "Calculating Optimization..." : "Run Optimization"}
              </Button>
              </Box>
                </form>
            </CardContent>
        </Card>
    );
}