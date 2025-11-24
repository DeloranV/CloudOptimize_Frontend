const API_BASE = import.meta.env.VITE_API_BASE || ""; 

/**
 * Generic fetch wrapper that handles JSON parsing and FastAPI error messages.
 */
async function apiFetch(path, opts = {}) {
  // Merge custom headers with default JSON headers
  const headers = {
    "Content-Type": "application/json",
    ...(opts.headers || {})
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers
  });

  if (!res.ok) {
    let errorMessage = `API error ${res.status}`;
    try {
      // Try to parse the error as JSON (FastAPI standard)
      const errorData = await res.json();
      
      // 1. Simple FastAPI error: { "detail": "Error message" }
      if (typeof errorData.detail === "string") {
        errorMessage = errorData.detail;
      } 
      // 2. Pydantic validation error: { "detail": [ { "msg": "...", "loc": ... } ] }
      else if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
        errorMessage = errorData.detail[0].msg || JSON.stringify(errorData.detail);
      }
    } catch (e) {
      // If response isn't JSON, fall back to text
      const text = await res.text();
      if (text) errorMessage += `: ${text}`;
    }
    throw new Error(errorMessage);
  }

  if (res.status === 204) return null;
  return res.json();
}

export async function fetchEC2({ region, instanceFamily, tenancy, operatingSystem, purchaseOption, page = 0 } = {}) {
  const filter_params = new URLSearchParams();

  if(instanceFamily != "Any") filter_params.set("instance_family", instanceFamily);
  if(tenancy != "Any") filter_params.set("tenancy", tenancy);
  if(operatingSystem != "Any") filter_params.set("operating_system", operatingSystem);
  if(purchaseOption != "Any") filter_params.set("purchase_option", purchaseOption);

  return apiFetch(`/api/offers/aws/ec2/${region}/${page}?${filter_params.toString()}`);
}

export async function fetchEBS({ region, storageMedia, volumeType, page = 0 } = {}) {
  const filter_params = new URLSearchParams();

  if(storageMedia != "Any") filter_params.set("storage_media", storageMedia);
  if(volumeType != "Any") filter_params.set("volume_type", volumeType);

  console.log(filter_params.toString());

  return apiFetch(`/api/offers/aws/ebs/${region}/${page}?${filter_params.toString()}`);
}

export async function postOptimize(payload) {
  return apiFetch(`/api/optimize`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function getJobStatus(jobId) {
  return apiFetch(`/api/optimize/${jobId}/status`);
}

export async function getJobResult(jobId) {
  return apiFetch(`/api/optimize/${jobId}/result`);
}

export async function getJobPoints(jobId) {
  return apiFetch(`/api/optimize/${jobId}/points`);
}