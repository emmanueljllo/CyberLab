(function () {
  const DEFAULT_URL = "http://127.0.0.1:8000";

  function baseUrl() {
    return (localStorage.getItem("cyberlab.apiBaseUrl") || DEFAULT_URL).replace(/\/+$/, "");
  }

  async function request(path, options = {}) {
    const response = await fetch(`${baseUrl()}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    if (!response.ok) {
      let detail = `API request failed (${response.status})`;
      try {
        const body = await response.json();
        detail = body.detail || detail;
      } catch (_) {}
      throw new Error(detail);
    }
    if (response.status === 204) return null;
    return response.json();
  }

  window.CyberLabAPI = {
    baseUrl,
    setBaseUrl(url) {
      localStorage.setItem("cyberlab.apiBaseUrl", String(url).trim().replace(/\/+$/, ""));
    },
    health() {
      return request("/api/health");
    },
    risks: {
      list: () => request("/api/risks"),
      create: (risk) => request("/api/risks", { method: "POST", body: JSON.stringify(risk) }),
      update: (id, risk) => request(`/api/risks/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(risk) }),
      remove: (id) => request(`/api/risks/${encodeURIComponent(id)}`, { method: "DELETE" }),
    },
  };
})();
