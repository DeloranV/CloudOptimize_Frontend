import React from "react";
import { useForm } from "react-hook-form";
import {
    Button, Box, Card, CardContent, Alert
} from "@mui/material";
import ComputeForm from "./ComputeForm";
import GeneralForm from "./GeneralForm";
import { useMutation } from "@tanstack/react-query";
import { postOptimize } from "../api";

// Icons
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function OptimizationForm({ onJobCreated }) {
    
    const { control, handleSubmit, setValue } = useForm({
        mode: "onChange",
        defaultValues: {
            horizontal_scaling: false,
            estimated_monthly_traffic_gb: 50,
            gpu_count: 0,
            gpu_memory: 0,
            usage_hours: 730, // Default 100% uptime
            purchase_option: "Any (Best Price)",
            providers: ["AWS"],
            region: "North America",
            budget: 1000
        }
    });

    const mutation = useMutation({
        mutationFn: (data) => postOptimize(data)
    });

    const onSubmit = async (formData) => {
        // --- 1. PREPARE PAYLOAD ---
        
        // Logic: Check if Azure is selected to handle GPU Memory exclusion
        const hasAzure = formData.providers && formData.providers.includes("Azure");

        const payload = {
            providers: formData.providers, 
            region: formData.region,
            budget: Number(formData.budget),
            usage_hours: Number(formData.usage_hours), // Critical for break-even calc
            
            // Convert "Any" to null so backend optimizes automatically
            purchase_option: formData.purchase_option === "Any (Best Price)" ? null : formData.purchase_option,

            compute_args: {
                vcpu_amount: formData.vcpu_amount,
                instance_family: formData.instance_family === "Any" ? null : formData.instance_family,
                cpu_architecture: formData.cpu_architecture,
                operating_system: formData.operating_system,
                licenses: formData.licenses,
                memory_gb: formData.memory_gb,
                // Maps to "Min Local NVMe" 
                storage_gb: formData.storage_gb, 
                gpu_count: formData.gpu_count,
                
                // FORCE GPU MEMORY TO NULL IF AZURE IS SELECTED
                // Otherwise backend might filter for exactly 0 VRAM
                gpu_memory: hasAzure ? null : formData.gpu_memory,
                
                horizontal_scaling: formData.horizontal_scaling,
                estimated_monthly_traffic_gb: formData.horizontal_scaling ? Number(formData.estimated_monthly_traffic_gb) : 0
            }
        };

        // --- 2. SEND TO API ---
        try {
            const res = await mutation.mutateAsync(payload);
            if (res?.job_id || res?.id) onJobCreated?.(res.job_id || res.id);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <Card elevation={2} sx={{ bgcolor: 'transparent', boxShadow: 'none' }}>
            <CardContent sx={{ p: 0 }}>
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
                            <ComputeForm control={control} setValue={setValue} />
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