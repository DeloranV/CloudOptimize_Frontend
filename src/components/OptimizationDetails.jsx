import React, { useState } from "react";
import { 
  Paper, Typography, Box, Grid, Chip, Divider, 
  Card, CardContent, Button, Stack, Table, TableBody, 
  TableCell, TableContainer, TableHead, TableRow,
  Accordion, AccordionSummary, AccordionDetails
} from "@mui/material";

// Icons
import CloudIcon from '@mui/icons-material/Cloud';
import MemoryIcon from '@mui/icons-material/Memory'; 
import PlaceIcon from '@mui/icons-material/Place';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import TagIcon from '@mui/icons-material/Tag';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DescriptionIcon from '@mui/icons-material/Description';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

// --- ASSETS ---
// Make sure these files exist in your public folder or src/assets
const PROVIDER_ASSETS = {
  "AWS": "/public/aws-color.svg", // Replace with your actual path
  "Azure": "/public/Microsoft_Azure_Logo.svg",
};

// --- STYLING HELPERS ---
const ServiceSection = ({ title, icon, children }) => (
  <Card 
    variant="outlined" 
    sx={{ 
      mb: 3, 
      bgcolor: '#1e1e1e', 
      borderColor: 'rgba(255, 255, 255, 0.12)', 
      color: 'white'
    }}
  >
    <Box sx={{ 
      bgcolor: 'rgba(255, 255, 255, 0.05)', 
      px: 2, py: 1.5, 
      display: 'flex', alignItems: 'center', gap: 1.5, 
      borderBottom: '1px solid rgba(255, 255, 255, 0.12)' 
    }}>
      {icon}
      <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#e0e0e0' }}>
        {title}
      </Typography>
    </Box>
    <CardContent>
      {children}
    </CardContent>
  </Card>
);

const SpecItem = ({ label, value }) => (
  <Grid item xs={6} sm={4} md={3}>
    <Typography variant="caption" sx={{ color: '#aaa', display: 'block', mb: 0.5 }}>
      {label}
    </Typography>
    <Typography variant="body2" fontWeight="medium" sx={{ color: '#fff' }}>
      {value !== null && value !== undefined ? value : "-"}
    </Typography>
  </Grid>
);

// --- SUB-COMPONENT: Individual Provider Accordion ---
const ProviderSolution = ({ providerName, items, defaultExpanded }) => {
  // Calculate totals
  const totalCost = items.reduce((acc, item) => acc + (item.price * item.n_instances), 0);
  const primaryItem = items[0];
  const region = primaryItem?.provider_region || primaryItem?.region || "Unknown";
  const isCluster = items.some(item => item.n_instances > 1);

  // Fallback for logo if image fails or path is wrong
  const hasLogo = PROVIDER_ASSETS[providerName];

  return (
    <Accordion 
      defaultExpanded={defaultExpanded}
      disableGutters 
      sx={{ 
        bgcolor: 'transparent', 
        color: 'white',
        mb: 2,
        border: '1px solid #333',
        borderRadius: '8px !important', // Force rounded corners
        overflow: 'hidden',
        '&:before': { display: 'none' }, 
        boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
      }}
    >
      {/* EXPANDABLE HEADER */}
      <AccordionSummary
        expandIcon={<ExpandMoreIcon sx={{ color: 'white' }} />}
        sx={{
          bgcolor: '#1565c0',
          backgroundImage: 'linear-gradient(135deg, #0a2c5fff 0%, #1976d2 100%)',
          color: 'white',
          px: 3, py: 1,
          '& .MuiAccordionSummary-content': { 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            my: 1
          }
        }}
      >
        {/* LEFT SIDE: LOGO + TAGS */}
        <Box display="flex" alignItems="center" gap={3}>
          {/* Logo Container */}
          <Box 
            sx={{ 
 
              borderRadius: 1, 
              p: 1, 
              height: 50, 
              width: 80, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center'
            }}
          >
             {hasLogo ? (
               <img 
                 src={PROVIDER_ASSETS[providerName]} 
                 alt={providerName} 
                 style={{ width: "100px" }} 
               />
             ) : (
               <Typography variant="h6" color="black" fontWeight="bold">{providerName}</Typography>
             )}
          </Box>

          {/* Info Tags */}
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1, mb: 0.5, textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
              {providerName} Configuration
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip 
                icon={<PlaceIcon style={{ fill: 'white', fontSize: 16 }} />} 
                label={region} 
                size="small" 
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)', 
                  color: 'white', 
                  backdropFilter: 'blur(4px)',
                  height: 24,
                  border: '1px solid rgba(255,255,255,0.1)'
                }} 
              />
              {isCluster && (
                 <Chip 
                   icon={<AutoGraphIcon style={{ fill: '#ffd700', fontSize: 16 }} />} 
                   label="Horizontal Scaling" 
                   size="small" 
                   sx={{ 
                     bgcolor: 'rgba(255,215,0,0.2)', 
                     color: '#ffd700', 
                     backdropFilter: 'blur(4px)',
                     height: 24,
                     border: '1px solid rgba(255,215,0,0.3)'
                   }} 
                 />
              )}
            </Stack>
          </Box>
        </Box>

        {/* RIGHT SIDE: PRICE */}
        <Box textAlign="right" sx={{ mr: 2 }}>
          <Typography variant="caption" sx={{ opacity: 0.8, letterSpacing: 1, textTransform: 'uppercase' }}>
            Total Run Rate
          </Typography>
          <Box display="flex" alignItems="center" justifyContent="flex-end">
            <AttachMoneyIcon fontSize="medium" sx={{ opacity: 0.9, mb: 0.5 }} />
            <Typography variant="h4" fontWeight="bold" sx={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
              {totalCost.toFixed(4)}
            </Typography>
            <Typography variant="body1" sx={{ ml: 0.5, opacity: 0.8, alignSelf: 'flex-end', mb: 0.5 }}>/ hr</Typography>
          </Box>
        </Box>

      </AccordionSummary>

      {/* DETAILS BODY */}
      <AccordionDetails sx={{ bgcolor: '#121212', p: 3, borderTop: '1px solid #333' }}>
        
        {/* --- SECTION A: INSTANCE LIST --- */}
        {items.map((item, index) => (
            <ServiceSection 
              key={index}
              title={`${item.n_instances}x ${item.instance_type}`} 
              icon={<MemoryIcon sx={{ color: '#90caf9' }} />}
            >
            <Box mb={3}>
              <Typography variant="h5" fontWeight="bold" sx={{ color: '#90caf9' }}>
                  {item.instance_type}
              </Typography>
              <Typography variant="body2" sx={{ color: '#ccc' }}>
                  {item.instance_family} • <span style={{ color: '#fff' }}>{item.operating_system}</span>
              </Typography>
              <Typography variant="body2" sx={{ color: '#666', fontStyle: 'italic' }}>
                  {item.product_family}
              </Typography>
            </Box>
            
            <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.1)' }} />
            
            <Grid container spacing={2}>
              <SpecItem label="Quantity" value={item.n_instances} />
              <SpecItem label="SKU" value={item.sku} />
              <SpecItem label="vCPU" value={item.vcpu} />
              <SpecItem label="Memory" value={`${item.memory_GB} GB`} />
              <SpecItem label="Storage" value={`${item.storage_GB} GB`} />
              <SpecItem label="Network" value={`${item.network_perf}`} />
              
              {/* Conditional GPU */}
              {item.gpu_count > 0 && (<SpecItem label="GPU Count" value={item.gpu_count} />)}
              {item.gpu_count > 0 && item.provider !== "Azure" && (<SpecItem label="GPU Memory" value={`${item.gpu_memory} GB`} />)}
              
              <SpecItem label="Tenancy" value={item.tenancy} />
              <SpecItem label="Purchase Option" value={item.purchase_option} />
            </Grid>
          </ServiceSection>
        ))}

        {/* --- SECTION B: COST TABLE --- */}
        <ServiceSection title="Cost Analysis & Offer Details" icon={<ReceiptLongIcon sx={{ color: '#66bb6a' }} />}>
          <TableContainer sx={{ bgcolor: 'transparent' }}>
            <Table size="small" sx={{ '& th': { borderBottom: '1px solid rgba(255,255,255,0.1)' }, '& td': { borderBottom: '1px solid rgba(255,255,255,0.05)' } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: '#aaa' }}>Service Description</TableCell>
                  <TableCell sx={{ color: '#aaa' }}>Audit Info</TableCell>
                  <TableCell align="right" sx={{ color: '#aaa' }}>Unit Price</TableCell>
                  <TableCell align="right" sx={{ color: '#aaa' }}>Qty</TableCell>
                  <TableCell align="right" sx={{ color: '#aaa' }}>Line Cost</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ color: 'white', verticalAlign: 'top' }}>
                      <Typography variant="body2" fontWeight="bold">{item.instance_family}</Typography>
                      <Typography variant="caption" color="#ccc">{item.instance_type}</Typography>
                      <Box mt={0.5}>
                        <Chip 
                          label={`${item.n_instances} instances`} 
                          size="small" 
                          sx={{ height: 20, fontSize: '0.65rem', bgcolor: 'rgba(144, 202, 249, 0.16)', color: '#90caf9' }} 
                        />
                      </Box>
                    </TableCell>
                    
                    <TableCell sx={{ color: 'white', verticalAlign: 'top' }}>
                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        <TagIcon sx={{ fontSize: 14, color: '#aaa' }} />
                        <Typography variant="caption" fontFamily="monospace">Code: {item.offer_code}</Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        <DescriptionIcon sx={{ fontSize: 14, color: '#aaa' }} />
                        <Typography variant="caption" fontFamily="monospace" sx={{maxWidth: 300, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>
                            {item.description || "No description available"}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell align="right" sx={{ color: '#ccc', verticalAlign: 'top' }}>
                      ${item.price?.toFixed(5)}
                    </TableCell>

                    <TableCell align="right" sx={{ color: '#ccc', verticalAlign: 'top' }}>
                      {item.n_instances}
                    </TableCell>

                    <TableCell align="right" sx={{ color: '#66bb6a', fontWeight: 'bold', verticalAlign: 'top' }}>
                      ${(item.price * item.n_instances).toFixed(4)}
                    </TableCell>
                  </TableRow>
                ))}
                
                <TableRow>
                  <TableCell colSpan={4} align="right" sx={{ borderBottom: 'none', pt: 2 }}>
                    <Typography variant="body2" sx={{ color: '#aaa', letterSpacing: 1 }}>TOTAL ESTIMATED COST</Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ borderBottom: 'none', pt: 2 }}>
                    <Typography variant="h6" sx={{ color: '#66bb6a', fontWeight: 'bold' }}>
                      ${totalCost.toFixed(4)}
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </ServiceSection>

      </AccordionDetails>
    </Accordion>
  );
};

// --- MAIN WRAPPER COMPONENT ---
export default function FullSolutionDetail({ data, onBack, jobId }) {

  // Safety Check
  const isEmpty = !data || (Array.isArray(data) && data.length === 0) || (typeof data === 'object' && Object.keys(data).length === 0);

  if (!jobId || isEmpty) return (
    <Paper elevation={3} sx={{ p: 4, textAlign: 'center', bgcolor: '#1e1e1e', color: 'white' }}>
      <Typography variant="h6" gutterBottom>No configuration data available.</Typography>
      <Button onClick={onBack} sx={{mt: 2}} variant="contained">Go Back</Button>
    </Paper>
  );

  // Normalize Data
  const normalizedData = Array.isArray(data) ? { "Solution": data } : data;

  return (
    <Box>
      {/* 0. NAVIGATION */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
        <Button 
          variant="text" 
          startIcon={<ArrowBackIcon />} 
          onClick={onBack}
          sx={{ color: '#90caf9', textTransform: 'none', fontSize: '1rem', '&:hover': { bgcolor: 'rgba(144,202,249,0.08)' } }}
        >
          Run another optimization
        </Button>
      </Stack>

      {/* 1. ITERATE PROVIDERS */}
      <Box>
        {Object.entries(normalizedData).map(([providerName, items], index) => (
            <ProviderSolution 
                key={providerName}
                providerName={providerName}
                items={items}
                defaultExpanded={index === 0} 
            />
        ))}
      </Box>
    </Box>
  );
}