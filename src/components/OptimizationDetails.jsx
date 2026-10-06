import React from "react";
import { 
  Paper, Typography, Box, Grid, Chip, Divider, 
  Card, CardContent, Button, Stack, Table, TableBody, 
  TableCell, TableContainer, TableHead, TableRow,
  Accordion, AccordionSummary, AccordionDetails
} from "@mui/material";

// Icons
import MemoryIcon from '@mui/icons-material/Memory'; 
import PlaceIcon from '@mui/icons-material/Place';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import TagIcon from '@mui/icons-material/Tag';
import DescriptionIcon from '@mui/icons-material/Description';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SavingsIcon from '@mui/icons-material/Savings';

// --- ASSETS ---
const PROVIDER_ASSETS = {
  "AWS": "/aws-color.svg", 
  "Azure": "/Microsoft_Azure_Logo.svg",
  "GCP": "/gcp-logo.svg" 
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

const SpecItem = ({ label, value, highlight = false }) => (
  <Grid item xs={6} sm={4} md={3}>
    <Typography variant="caption" sx={{ color: '#aaa', display: 'block', mb: 0.5 }}>
      {label}
    </Typography>
    <Typography 
      variant="body2" 
      fontWeight={highlight ? "bold" : "medium"} 
      sx={{ color: highlight ? '#66bb6a' : '#fff' }}
    >
      {value !== null && value !== undefined ? value : "-"}
    </Typography>
  </Grid>
);

// --- SUB-COMPONENT: Individual Provider Accordion ---
const ProviderSolution = ({ providerName, providerData, defaultExpanded }) => {
  
  // 1. EXTRACT DATA SAFELY
  // The backend returns { items: [...], total_monthly_cost: 123.45 }
  const items = providerData.items || []; 
  const totalMonthlyCost = providerData.total_monthly_cost || 0;

  const primaryItem = items.find(i => i.instance_type !== "Load Balancer") || items[0];
  const region = primaryItem?.provider_region || primaryItem?.region || "Unknown";
  const isCluster = items.some(item => item.n_instances > 1);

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
        borderRadius: '8px !important', 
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
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', my: 1 
          }
        }}
      >
        {/* LEFT: LOGO + TAGS */}
        <Box display="flex" alignItems="center" gap={3}>
          <Box sx={{ 
              borderRadius: 1, p: 1, height: 50, width: 80, 
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              bgcolor: 'rgba(255,255,255,0.9)' 
            }}>
             {hasLogo ? (
               <img src={PROVIDER_ASSETS[providerName]} alt={providerName} style={{ width: "100%", maxHeight: "100%" }} />
             ) : (
               <Typography variant="h6" color="black" fontWeight="bold">{providerName}</Typography>
             )}
          </Box>

          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1, mb: 0.5 }}>
              {providerName} Configuration
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip 
                icon={<PlaceIcon style={{ fill: 'white', fontSize: 16 }} />} 
                label={region} 
                size="small" 
                sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.1)' }} 
              />
              {isCluster && (
                 <Chip 
                   icon={<AutoGraphIcon style={{ fill: '#ffd700', fontSize: 16 }} />} 
                   label="Cluster" 
                   size="small" 
                   sx={{ bgcolor: 'rgba(255,215,0,0.2)', color: '#ffd700', border: '1px solid rgba(255,215,0,0.3)' }} 
                 />
              )}
            </Stack>
          </Box>
        </Box>

        {/* RIGHT: COST */}
        <Box textAlign="right" sx={{ mr: 2 }}>
          <Typography variant="caption" sx={{ opacity: 0.8, letterSpacing: 1, textTransform: 'uppercase' }}>
            Est. Monthly Cost
          </Typography>
          <Box display="flex" alignItems="center" justifyContent="flex-end">
            <AttachMoneyIcon fontSize="medium" sx={{ opacity: 0.9, mb: 0.5 }} />
            <Typography variant="h4" fontWeight="bold" sx={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
              {totalMonthlyCost.toFixed(2)}
            </Typography>
          </Box>
        </Box>
      </AccordionSummary>

      {/* DETAILS BODY */}
      <AccordionDetails sx={{ bgcolor: '#121212', p: 3, borderTop: '1px solid #333' }}>
        
        {/* --- SECTION A: INSTANCE LIST --- */}
        {items.map((item, index) => {
            const isReserved = item.purchase_option === 'Reserved';
            return (
                <ServiceSection 
                  key={index}
                  title={`${item.n_instances}x ${item.instance_type}`} 
                  icon={<MemoryIcon sx={{ color: '#90caf9' }} />}
                >
                <Box mb={3}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                      <Box>
                          <Typography variant="h5" fontWeight="bold" sx={{ color: '#90caf9' }}>
                              {item.instance_type}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#ccc' }}>
                              {item.instance_family} • <span style={{ color: '#fff' }}>{item.operating_system}</span>
                          </Typography>
                      </Box>
                      {/* Reservation Chip */}
                      {isReserved && (
                          <Chip 
                            icon={<SavingsIcon style={{ fontSize: 16 }} />}
                            label={`Reserved: ${item.reservation_term}`}
                            color="success"
                            variant="outlined"
                          />
                      )}
                      {!isReserved && item.purchase_option === 'OnDemand' && (
                          <Chip 
                            icon={<AccessTimeIcon style={{ fontSize: 16 }} />}
                            label="On-Demand"
                            color="default"
                            variant="outlined"
                            sx={{ borderColor: '#555', color: '#aaa' }}
                          />
                      )}
                  </Box>
                </Box>
                
                <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.1)' }} />
                
                <Grid container spacing={2}>
                  <SpecItem label="Quantity" value={item.n_instances} />
                  {/* Use internal_ref or sku for display */}
                  <SpecItem label="SKU" value={item.internal_sku || item.sku} /> 
                  <SpecItem label="vCPU" value={item.vcpu} />
                  <SpecItem label="Memory" value={`${item.memory_GB} GB`} />
                  <SpecItem label="Storage" value={`${item.storage_GB} GB`} />
                  
                  {item.gpu_count > 0 && (<SpecItem label="GPU" value={`${item.gpu_count}x ${item.gpu_memory}GB`} />)}
                  
                  <SpecItem label="Hourly Rate" value={`$${item.price?.toFixed(4)}`} />
                  <SpecItem label="Monthly Total" value={`$${item.estimated_monthly_cost}`} highlight />
                </Grid>
              </ServiceSection>
            );
        })}

        {/* --- SECTION B: COST TABLE --- */}
        <ServiceSection title="Billing Breakdown" icon={<ReceiptLongIcon sx={{ color: '#66bb6a' }} />}>
          <TableContainer sx={{ bgcolor: 'transparent' }}>
            <Table size="small" sx={{ '& th': { borderBottom: '1px solid rgba(255,255,255,0.1)' }, '& td': { borderBottom: '1px solid rgba(255,255,255,0.05)' } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: '#aaa' }}>Line Item</TableCell>
                  <TableCell sx={{ color: '#aaa' }}>Billing ID</TableCell>
                  <TableCell align="right" sx={{ color: '#aaa' }}>Unit Price (Hr)</TableCell>
                  <TableCell align="right" sx={{ color: '#aaa' }}>Qty</TableCell>
                  <TableCell align="right" sx={{ color: '#aaa' }}>Est. Monthly</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ color: 'white', verticalAlign: 'top' }}>
                      <Typography variant="body2" fontWeight="bold">{item.instance_family || item.instance_type}</Typography>
                      <Box display="flex" gap={1} mt={0.5}>
                          <Chip 
                            label={item.purchase_option} 
                            size="small" 
                            sx={{ height: 18, fontSize: '0.6rem', bgcolor: 'rgba(255,255,255,0.1)', color: '#ccc' }} 
                          />
                          {item.reservation_term && (
                              <Chip 
                                label={item.reservation_term} 
                                size="small" 
                                sx={{ height: 18, fontSize: '0.6rem', bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#81c784' }} 
                              />
                          )}
                      </Box>
                    </TableCell>
                    
                    <TableCell sx={{ color: 'white', verticalAlign: 'top' }}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <TagIcon sx={{ fontSize: 14, color: '#aaa' }} />
                        {/* Display Provider SKU or Offer Code */}
                        <Typography variant="caption" fontFamily="monospace">
                            {item.provider_offer_code ? item.provider_offer_code.substring(0, 15) + "..." : "-"}
                        </Typography>
                      </Box>
                      <Typography variant="caption" sx={{ color: '#666', display: 'block' }}>
                          SKU: {item.provider_sku || "-"}
                      </Typography>
                    </TableCell>

                    <TableCell align="right" sx={{ color: '#ccc', verticalAlign: 'top' }}>
                      ${item.price?.toFixed(5)}
                    </TableCell>

                    <TableCell align="right" sx={{ color: '#ccc', verticalAlign: 'top' }}>
                      {item.n_instances}
                    </TableCell>

                    <TableCell align="right" sx={{ color: '#66bb6a', fontWeight: 'bold', verticalAlign: 'top' }}>
                      ${item.estimated_monthly_cost?.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
                
                <TableRow>
                  <TableCell colSpan={4} align="right" sx={{ borderBottom: 'none', pt: 2 }}>
                    <Typography variant="body2" sx={{ color: '#aaa', letterSpacing: 1 }}>TOTAL ESTIMATED MONTHLY</Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ borderBottom: 'none', pt: 2 }}>
                    <Typography variant="h6" sx={{ color: '#66bb6a', fontWeight: 'bold' }}>
                      ${totalMonthlyCost.toFixed(2)}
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

  const isEmpty = !data || (Array.isArray(data) && data.length === 0) || (typeof data === 'object' && Object.keys(data).length === 0);

  if (!jobId || isEmpty) return (
    <Paper elevation={3} sx={{ p: 4, textAlign: 'center', bgcolor: '#1e1e1e', color: 'white' }}>
      <Typography variant="h6" gutterBottom>No configuration data available.</Typography>
      <Button onClick={onBack} sx={{mt: 2}} variant="contained">Go Back</Button>
    </Paper>
  );

  // 1. DATA NORMALIZATION
  // Ensure we always have the structure { "ProviderName": { items: [], total_monthly_cost: 0 } }
  let normalizedData = {};

  if (Array.isArray(data)) {
      // Single Instance Result (Array of best options per provider)
      data.forEach(item => {
          normalizedData[item.provider] = {
              items: [item],
              total_monthly_cost: item.estimated_monthly_cost // Use the pre-calculated total
          };
      });
  } else {
      // MIP Cluster Result (Already a dictionary)
      normalizedData = data;
  }

  return (
    <Box>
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

      <Box>
        {Object.entries(normalizedData).map(([providerName, providerData], index) => (
            <ProviderSolution 
                key={providerName}
                providerName={providerName}
                providerData={providerData}
                defaultExpanded={index === 0} 
            />
        ))}
      </Box>
    </Box>
  );
}