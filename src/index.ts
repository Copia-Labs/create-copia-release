import * as core from '@actions/core'
import { HttpClient } from '@actions/http-client'

interface CreateReleasePayload {
  tag_name: string
  target_commitish?: string
  name?: string
  body?: string
  draft?: boolean
  prerelease?: boolean
}

interface ReleaseResponse {
  id: number
  html_url: string
  tag_name: string
  name: string
  message?: string
}

async function run(): Promise<void> {
  try {
    // Read server URL: use input if provided, otherwise fall back to GITHUB_SERVER_URL
    const serverUrl = (
      core.getInput('server_url') || process.env.GITHUB_SERVER_URL || ''
    ).replace(/\/+$/, '')
    if (!serverUrl) {
      throw new Error(
        'server_url input or GITHUB_SERVER_URL environment variable must be set'
      )
    }
    const token = core.getInput('token', { required: true })
    const owner = core.getInput('owner', { required: true })
    const repo = core.getInput('repo', { required: true })
    const tagName = core.getInput('tag_name', { required: true })

    // Read optional inputs
    const target = core.getInput('target')
    const name = core.getInput('name')
    const body = core.getInput('body')
    const draft = core.getBooleanInput('draft')
    const prerelease = core.getBooleanInput('prerelease')

    // Mask the token so it never appears in logs
    core.setSecret(token)

    // Build the request payload
    const payload: CreateReleasePayload = { tag_name: tagName }

    if (target) {
      payload.target_commitish = target
    }

    if (name) {
      payload.name = name
    }

    if (body) {
      payload.body = body
    }

    if (draft) {
      payload.draft = true
    }

    if (prerelease) {
      payload.prerelease = true
    }

    // Create HTTP client with token auth
    const http = new HttpClient('create-copia-release', [], {
      headers: {
        Authorization: `token ${token}`,
        'Content-Type': 'application/json'
      }
    })

    const url = `${serverUrl}/api/v1/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases`
    core.info(`Creating release for tag '${tagName}' in ${owner}/${repo}`)

    const response = await http.postJson<ReleaseResponse>(url, payload)
    const statusCode = response.statusCode
    const result = response.result

    if (statusCode === 201 && result) {
      core.info(`Release '${result.tag_name}' created: ${result.html_url}`)
      core.setOutput('release_id', result.id)
      core.setOutput('release_url', result.html_url)
      core.setOutput('json', JSON.stringify(result))
    } else if (statusCode === 409) {
      core.setFailed(`A release with tag '${tagName}' already exists`)
    } else if (statusCode === 422) {
      const message = result?.message ?? 'unknown validation error'
      core.setFailed(`Validation failed: ${message}`)
    } else if (statusCode === 404) {
      core.setFailed('Not found — verify owner, repo, and token permissions')
    } else if (statusCode === 401 || statusCode === 403) {
      core.setFailed(
        'Authentication failed — verify token is valid and has sufficient permissions'
      )
    } else {
      core.setFailed(`Unexpected API response: HTTP ${statusCode}`)
    }
  } catch (error) {
    core.setFailed((error as Error).message)
  }
}

run()
