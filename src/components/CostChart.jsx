import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Box, Typography } from "@mui/material";
import { getJobPoints } from "../api";

async function fetchPoints(jobId) {
  if (!jobId) return null;
  return getJobPoints(jobId);
}

export default function CostChart({ jobId }) {
  // FIX: Changed to single object argument for v5 compliance
  const { data, error, isFetching } = useQuery({
    queryKey: ["jobPoints", jobId],
    queryFn: () => fetchPoints(jobId),
    enabled: !!jobId,
    refetchInterval: 5000, // poll every 5s
    staleTime: 1000 * 5,
  });

  if (!jobId) return <Typography variant="body2">Run an optimization to view timeline.</Typography>;
  
  // logic: if loading for the first time or loading with no cached data
  if (isFetching && !data) return <Typography variant="body2">Loading chart...</Typography>;
  
  if (error) return <Typography color="error">Error loading chart</Typography>;
  
  if (!data || !data.series || data.series.length === 0) return <Typography variant="body2">No data yet</Typography>;

  const series = (data.series || []).map((p) => ({
    ...p,
    timeLabel: typeof p.time === "number" ? new Date(p.time).toISOString().slice(0, 10) : p.time
  }));

  return (
    <Box sx={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <AreaChart data={series}>
          <XAxis dataKey="timeLabel" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Area dataKey="ec2" stackId="1" name="EC2" fill="#8884d8" stroke="#8884d8" />
          <Area dataKey="ebs" stackId="1" name="EBS" fill="#82ca9d" stroke="#82ca9d" />
          <Area dataKey="s3" stackId="1" name="S3" fill="#ffc658" stroke="#ffc658" />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
}