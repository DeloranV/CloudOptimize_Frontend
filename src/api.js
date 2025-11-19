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

export async function fetchSKUs({ page = 1, per_page = 25, service = "ec2", region } = {}) {
  // Filter out undefined/null values so we don't send "region=undefined" string to backend
  // const params = { page, per_page, service, region };
  const params = { service, region };
  // Object.keys(params).forEach(key => 
  //   (params[key] === undefined || params[key] === null || params[key] === "") && delete params[key]
  // );

  const q = new URLSearchParams(params).toString();
  return apiFetch(`/api/offers/aws/${params.region}/${params.service}/${page}`);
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