# Create Copia Release

A GitHub Action that creates a release on a [Copia](https://app.copia.io) instance via the REST API.

Works on both Copia-hosted and self-hosted runners — only requires the Node.js runtime.

## Usage

### Minimal Example

```yaml
- uses: Copia-Labs/create-copia-release@v1
  with:
    token: ${{ secrets.COPIA_TOKEN }}
    owner: my-org
    repo: my-project
    tag_name: v1.0.0
```

### Full Example

```yaml
- uses: Copia-Labs/create-copia-release@v1
  id: create-release
  with:
    server_url: https://app.copia.io # optional override
    token: ${{ secrets.COPIA_TOKEN }}
    owner: my-org
    repo: my-project
    tag_name: v1.0.0
    target: main
    name: 'Release v1.0.0'
    body: |
      Automated release from CI.

      Workflow: ${{ github.workflow }}
      Run: ${{ github.run_id }}
    draft: 'false'
    prerelease: 'false'

- name: Print release URL
  run: echo "Created release ${{ steps.create-release.outputs.release_url }}"
```

## Inputs

| Name         | Required | Default                    | Description                                                                                            |
| ------------ | -------- | -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `token`      | yes      | —                          | Personal access token                                                                                  |
| `owner`      | yes      | —                          | Repository owner (user or organization)                                                                |
| `repo`       | yes      | —                          | Repository name                                                                                        |
| `tag_name`   | yes      | —                          | Tag name for the release (e.g. `v1.0.0`)                                                               |
| `target`     | no       | `''`                       | Branch or commit SHA to tag (defaults to repo default branch)                                          |
| `name`       | no       | `''`                       | Release title                                                                                          |
| `body`       | no       | `''`                       | Release description / notes                                                                            |
| `draft`      | no       | `'false'`                  | Create as a draft release                                                                              |
| `prerelease` | no       | `'false'`                  | Mark as a prerelease                                                                                   |
| `server_url` | no       | `<URL of workflow origin>` | Base URL of the Copia instance. Defaults to the URL of the server where the workflow was started from. |

## Outputs

| Name          | Description                         |
| ------------- | ----------------------------------- |
| `release_id`  | The ID of the created release       |
| `release_url` | The HTML URL of the created release |
| `json`        | The full JSON API response          |

## Error Handling

The action fails with a descriptive message for common API errors:

| HTTP Status | Meaning                                         |
| ----------- | ----------------------------------------------- |
| 409         | A release with the specified tag already exists |
| 422         | Validation failed                               |
| 404         | Repository or resource not found                |
| 401/403     | Authentication or authorization failed          |

## Development

```bash
npm install
npm run build    # bundles dist/index.js via ncc
```

The `dist/` directory is committed to the repository so the action runs without an install step.
