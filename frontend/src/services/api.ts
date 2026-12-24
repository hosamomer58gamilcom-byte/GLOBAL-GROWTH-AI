const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV
    ? 'http://127.0.0.1:8000'
    : 'https://global-growth-ai.onrender.com')

export interface HealthResponse {
  status: string
  service: string
  timestamp: string
}

export interface Project {
  id: number
  name: string
  website_url: string
  description: string
  created_at: string
}

export interface ProjectCreate {
  name: string
  website_url: string
  description: string
}

export interface ProjectsResponse {
  status: string
  total: number
  projects: Project[]
}

export async function checkBackendHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`)

  if (!response.ok) {
    throw new Error(`Backend error: ${response.status}`)
  }

  return response.json()
}

export async function getProjects(): Promise<ProjectsResponse> {
  const response = await fetch(`${API_BASE_URL}/projects`)

  if (!response.ok) {
    throw new Error('Failed to load projects')
  }

  return response.json()
}

export async function createProject(
  project: ProjectCreate
): Promise<{ status: string; message: string; project: Project }> {
  const response = await fetch(`${API_BASE_URL}/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(project),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Failed to create project')
  }

  return data
}