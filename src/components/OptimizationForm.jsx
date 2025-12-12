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
import { createTheme, ThemeProvider } from '@mui/material/styles';

// Icons
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function OptimizationForm({ onJobCreated }) {
    const { control, handleSubmit } = useForm({
        mode: "onChange",
    });

    const mutation = useMutation({
        mutationFn: (data) => postOptimize(data)
    });

    const onSubmit = async (formData) => {
        console.log(formData);
        const payload = {
            // Join array to string "AWS,Azure" or keep as array depending on your API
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
                horizontal_scaling: formData.horizontal_scaling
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
                    
                    {/* Top: Compute & Storage */}
                    <Box 
                        display="flex" 
                        flexDirection={{ xs: "column", md: "row" }} 
                        gap={3} 
                        alignItems="flex-start"
                    >
                        <Box flex={2} width="100%">
                            <ComputeForm control={control} />
                        </Box>
                        <Box flex={1} width="100%">
                            <StorageForm control={control} />
                        </Box>
                    </Box>

                    {/* Middle: General Requirements */}
                    <Box pt={3}>
                        <GeneralForm control={control} />
                    </Box>
                    
                    {/* Bottom: Submit */}
                    <Box pt={4} display="flex" justifyContent="center">

                        <Button
                            type="submit" 
                            variant="contained" 
                            size="large"
                            color="primary"
                            disabled={mutation.isPending}
                            startIcon={mutation.isPending ? null : <CloudUploadIcon />}
                            sx={{ px: 6, py: 1.5, fontWeight: "bold" }}
                        >
                            {mutation.isPending ? "Calculating Optimization..." : "Run Optimization"}
                        </Button>

                    </Box>
                </form>
            </CardContent>
        </Card>
    );
}