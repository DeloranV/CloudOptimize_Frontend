import React from "react";
import { useForm } from "react-hook-form";
import {
    Button, Box, Card, CardContent, Alert
} from "@mui/material";
import ComputeForm from "./ComputeForm";
import StorageForm from "./StorageForm";
import GeneralForm from "./GeneralForm";
import { useMutation } from "@tanstack/react-query";
import { postOptimize } from "../api";

// Icons
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function OptimizationForm({ onJobCreated }) {
    // FIX: Destructure setValue so we can pass it to ComputeForm
    const { control, handleSubmit, setValue } = useForm({
        mode: "onChange",
        defaultValues: {
            // Good practice to init specific conditional fields
            horizontal_scaling: false,
            estimated_monthly_traffic_gb: 50, // Default value
            gpu_count: 0,
            gpu_memory: 0
        }
    });

    const mutation = useMutation({
        mutationFn: (data) => postOptimize(data)
    });

    const onSubmit = async (formData) => {
        const payload = {
            providers: formData.providers, 
            region: formData.region,
            budget: Number(formData.budget),
            unit_type: "Hrs",
            purchase_option: formData.purchase_option,
            ignore_free: formData.ignore_free,

            compute_args: {
                vcpu_amount: formData.vcpu_amount,
                instance_family: formData.instance_family === "Any" ? null : formData.instance_family,
                cpu_architecture: formData.cpu_architecture,
                operating_system: formData.operating_system,
                licenses: formData.licenses,
                memory_gb: formData.memory_gb,
                storage_gb: formData.storage_gb,
                gpu_count: formData.gpu_count,
                gpu_memory: formData.gpu_memory,
                network_perf: formData.network_perf,
                horizontal_scaling: formData.horizontal_scaling,
                // NEW: Pass traffic estimate if horizontal scaling is on
                estimated_monthly_traffic_gb: formData.horizontal_scaling ? Number(formData.estimated_monthly_traffic_gb) : 0
            }
        };

        try {
            const res = await mutation.mutateAsync(payload);
            if (res?.job_id || res?.id) onJobCreated?.(res.job_id || res.id);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <Card elevation={2}>
            <CardContent>
                {mutation.isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        Error: {mutation.error.message}
                    </Alert>
                )}
                <form onSubmit={handleSubmit(onSubmit)}>
                    
                    <Box 
                        display="flex" 
                        flexDirection={{ xs: "column", md: "row" }} 
                        gap={3} 
                        alignItems="flex-start"
                    >
                        <Box flex={2} width="100%">
                            {/* Pass setValue here */}
                            <ComputeForm control={control} setValue={setValue} />
                        </Box>
                        <Box flex={1} width="100%">
                            <StorageForm control={control} />
                        </Box>
                    </Box>

                    <Box pt={3}>
                        <GeneralForm control={control} />
                    </Box>
                    
                    <Box pt={4} display="flex" justifyContent="center">
                        <Button
                            type="submit" 
                            variant="contained" 
                            size="large"
                            disabled={mutation.isPending}
                            startIcon={mutation.isPending ? null : <CloudUploadIcon />}
                            sx={{ 
                                px: 6, py: 1.5, fontWeight: "bold",
                                background: 'linear-gradient(135deg, #0a2c5fff 0%, #1976d2 100%)',
                                boxShadow: '0 4px 10px rgba(10, 44, 95, 0.3)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #08234d 0%, #1565c0 100%)',
                                    boxShadow: '0 6px 14px rgba(10, 44, 95, 0.5)',
                                }
                            }}
                        >
                            {mutation.isPending ? "Calculating Optimization..." : "Run Optimization"}
                        </Button>
                    </Box>
                </form>
            </CardContent>
        </Card>
    );
}