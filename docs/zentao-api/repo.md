# 代码库 (repo)

代码库管理，支持获取空间下的代码库列表、获取代码库列表、获取代码库 Webhook 列表、获取代码库 Webhook 执行日志、创建代码库、创建代码库分支、导入代码库、创建代码库 Webhook、获取代码提交详情、编辑代码库、修改代码库 Webhook、删除代码库

## 动作概览

| SDK 动作 | 说明 | 方法 | 路径 |
| --- | --- | --- | --- |
| `list` | 获取空间下的代码库列表 | `GET` | `/spaces/{spaceID}/repos` |
| `listAll` | 获取代码库列表 | `GET` | `/repos` |
| `webhooks` | 获取代码库 Webhook 列表 | `GET` | `/repos/{repoID}/webhooks` |
| `webhookLogs` | 获取代码库 Webhook 执行日志 | `GET` | `/repos/{repoID}/webhooks/{webhookID}/executions` |
| `create` | 创建代码库 | `POST` | `/repos` |
| `createBranch` | 创建代码库分支 | `POST` | `/repos/{repoID}/branches` |
| `import` | 导入代码库 | `POST` | `/repos/import` |
| `createWebhook` | 创建代码库 Webhook | `POST` | `/repos/{repoID}/webhooks` |
| `getCommit` | 获取代码提交详情 | `GET` | `/repos/{repoID}/commits/{revision}` |
| `update` | 编辑代码库 | `PUT` | `/repos/{repoID}` |
| `updateWebhook` | 修改代码库 Webhook | `PUT` | `/repos/{repoID}/webhooks/{webhookID}` |
| `delete` | 删除代码库 | `DELETE` | `/repos/{repoID}` |

## 获取空间下的代码库列表

需 repo.maintain 权限及空间访问权限，独立授权空间另需空间内的 repo.maintain 权限。仅返回未删除、非导入中且当前用户可访问的代码库；url.http、url.ssh 可能缺省，克隆地址保持服务端原值。

- SDK 调用：`request("repo/list", params)`
- HTTP：`GET /spaces/{spaceID}/repos`
- 动作类型：`list`
- 最低禅道版本：`22.7` / `biz13.7` / `max8.7` / `ipd5.7`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `spaceID` | 代码库空间 ID，正整数 |

### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `pageID` | number | 否 | `1` | 页码，从 1 开始的正整数 |
| `recPerPage` | number | 否 | `20` | 每页条数，范围 1～100 |
| `orderBy` | string | 否 | `id_desc` | 排序方式<br>`id_asc` ID 升序<br>`id_desc` ID 降序<br>`name_asc` 名称升序<br>`name_desc` 名称降序 |

### 请求体

无请求体。

### 返回值

- 返回形态：`list`
- 对象类型：`repo`
- 结果字段：`repos`
- 分页字段：`pager`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/list", {
  "spaceID": 1,
  "pageID": 1,
  "recPerPage": 20,
  "orderBy": "id_desc"
});
```
## 获取代码库列表

分页返回当前用户可见的代码库，可传 spaceID 限定空间。需要克隆地址时，使用 repo/list 查询指定空间。

- SDK 调用：`request("repo/listAll", params)`
- HTTP：`GET /repos`
- 动作类型：`list`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

无路径参数。

### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `spaceID` | number | 否 |  | 代码库空间 ID，正整数；省略时返回当前用户可见的所有代码库。 |
| `pageID` | number | 否 | `1` | 页码，默认 1，必须大于 0。 |
| `recPerPage` | number | 否 | `20` | 每页记录数，默认 20，范围 1～100。 |
| `orderBy` | string | 否 | `id_desc` | 排序方式，默认 id_desc<br>`id_asc` ID 升序<br>`id_desc` ID 降序<br>`name_asc` 名称升序<br>`name_desc` 名称降序 |

### 请求体

无请求体。

### 返回值

- 返回形态：`list`
- 对象类型：`repo`
- 结果字段：`repoList`
- 分页字段：`pager`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/listAll", {
  "spaceID": 1,
  "pageID": "1",
  "recPerPage": "20",
  "orderBy": "id_desc"
});
```
## 获取代码库 Webhook 列表

分页返回 Webhook 摘要，包括启用状态和最近一次执行结果。

- SDK 调用：`request("repo/webhooks", params)`
- HTTP：`GET /repos/{repoID}/webhooks`
- 动作类型：`list`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `repoID` | 代码库 ID，正整数 |

### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `orderBy` | string | 否 | `createdDate_desc` | 排序字段和方向，格式为 name_asc、status_desc、latestStatus_asc、createdDate_desc 或 editedDate_desc，默认 createdDate_desc。 |
| `recPerPage` | number | 否 | `20` | 每页记录数，默认 20。 |
| `pageID` | number | 否 | `1` | 页码，默认 1。 |

### 请求体

无请求体。

### 返回值

- 返回形态：`list`
- 对象类型：`webhook`
- 结果字段：`webhooks`
- 分页字段：`pager`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/webhooks", {
  "repoID": 1,
  "orderBy": "createdDate_desc",
  "recPerPage": "20",
  "pageID": "1"
});
```
## 获取代码库 Webhook 执行日志

返回执行时间、触发事件、耗时、结果和 HTTP 状态等摘要信息。

- SDK 调用：`request("repo/webhookLogs", params)`
- HTTP：`GET /repos/{repoID}/webhooks/{webhookID}/executions`
- 动作类型：`list`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `repoID` | 代码库 ID，正整数 |
| `webhookID` | Webhook ID，正整数 |

### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `orderBy` | string | 否 | `created_desc` | 排序字段和方向，支持 createdDate、result、triggerType 与 asc/desc，默认 created_desc。 |
| `recPerPage` | number | 否 | `20` | 每页记录数，默认 20。 |
| `pageID` | number | 否 | `1` | 页码，默认 1。 |

### 请求体

无请求体。

### 返回值

- 返回形态：`list`
- 对象类型：`webhooklog`
- 结果字段：`logs`
- 分页字段：`pager`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/webhookLogs", {
  "repoID": 1,
  "webhookID": 1,
  "orderBy": "created_desc",
  "recPerPage": "20",
  "pageID": "1"
});
```
## 创建代码库

需配置 GitFox，具备 repo.createRepo 全局权限、空间及关联产品访问权限；私有空间或独立授权空间另需空间内的 repo.create 权限，独立授权空间还需 repo.createRepo 权限。以当前 Token 用户创建，默认 main 分支并初始化 README；返回 id，不返回克隆地址。超时或后续步骤失败时远端代码库可能已创建，重试前应查询目标空间核对。

- SDK 调用：`request("repo/create", params)`
- HTTP：`POST /repos`
- 动作类型：`create`
- 最低禅道版本：`22.7` / `biz13.7` / `max8.7` / `ipd5.7`

### 路径参数

无路径参数。

### 查询参数

无查询参数。

### 请求体

请求体必填：是
请求媒体类型：`application/json`

Schema:

```json
{
  "type": "object",
  "required": [
    "space",
    "product",
    "name"
  ],
  "example": {
    "space": 10,
    "product": [
      12
    ],
    "name": "demo"
  },
  "properties": {
    "space": {
      "type": "integer",
      "minimum": 1,
      "description": "代码库空间 ID，使用 JSON 数字；字段名为 space"
    },
    "product": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "integer",
        "minimum": 1
      },
      "description": "关联产品 ID 的非空正整数数组，例如 [12]；不接受字符串元素或逗号分隔字符串"
    },
    "name": {
      "type": "string",
      "minLength": 1,
      "pattern": "^[A-Za-z_][A-Za-z0-9_.-]*$",
      "description": "去除首尾空白后，以英文字母或下划线开头，后续仅允许英文字母、数字、下划线、连字符和点"
    },
    "desc": {
      "type": "string",
      "defaultValue": "",
      "description": "代码库描述；可选字段使用默认值时应省略，不传 null"
    },
    "acl": {
      "type": "string",
      "defaultValue": "open",
      "options": [
        {
          "value": "open",
          "label": "公开"
        },
        {
          "value": "private",
          "label": "私有"
        }
      ],
      "description": "访问权限，private 时 members 必须非空"
    },
    "members": {
      "type": "array",
      "defaultValue": [],
      "items": {
        "type": "string",
        "minLength": 1
      },
      "description": "成员账号数组，账号须存在、未删除且未关闭；acl=private 时必填且非空，服务端自动加入当前创建者"
    }
  }
}
```

示例:

```json
{
  "space": 10,
  "product": [
    12
  ],
  "name": "demo"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`repo`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/create", {
  "space": 10,
  "product": [
    12
  ],
  "name": "demo"
});
```
## 创建代码库分支

关联 Bug、需求或任务时，须同时传入 linkObjectType 和 linkObjectID。返回的 id 为代码库 ID，branchName 为新分支名。

- SDK 调用：`request("repo/createBranch", params)`
- HTTP：`POST /repos/{repoID}/branches`
- 动作类型：`create`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `repoID` | 代码库 ID，正整数 |

### 查询参数

无查询参数。

### 请求体

请求体必填：是

Schema:

```json
{
  "type": "object",
  "properties": {
    "branchFrom": {
      "type": "string",
      "description": "分支来源，例如 main。"
    },
    "branchName": {
      "type": "string",
      "description": "新分支名称。"
    },
    "linkObjectType": {
      "type": "string",
      "enum": [
        "bug",
        "story",
        "task"
      ],
      "description": "关联对象类型，可选 bug、story、task，与 linkObjectID 必须同时传入。"
    },
    "linkObjectID": {
      "type": "integer",
      "minimum": 1,
      "description": "关联对象 ID，正整数，与 linkObjectType 必须同时传入。"
    }
  },
  "required": [
    "branchFrom",
    "branchName"
  ],
  "example": {
    "branchFrom": "main",
    "branchName": "bug_fix",
    "linkObjectType": "bug",
    "linkObjectID": 5
  }
}
```

示例:

```json
{
  "branchFrom": "main",
  "branchName": "bug_fix",
  "linkObjectType": "bug",
  "linkObjectID": 5
}
```

### 返回值

- 返回形态：`object`
- 对象类型：无统一对象类型

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/createBranch", {
  "repoID": 1,
  "branchFrom": "main",
  "branchName": "bug_fix",
  "linkObjectType": "bug",
  "linkObjectID": 5
});
```
## 导入代码库

通过 GitFox 导入第三方代码库。product 为产品 ID 字符串，私有库还须提供成员账号。

- SDK 调用：`request("repo/import", params)`
- HTTP：`POST /repos/import`
- 动作类型：`create`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

无路径参数。

### 查询参数

无查询参数。

### 请求体

请求体必填：是

Schema:

```json
{
  "type": "object",
  "properties": {
    "spaceID": {
      "type": "integer",
      "minimum": 1,
      "description": "导入到 GitFox 的空间 ID。"
    },
    "name": {
      "type": "string",
      "description": "代码库名称，去除首尾空白，格式由 GitFox 校验。"
    },
    "desc": {
      "type": "string",
      "default": "",
      "description": "代码库描述，默认空字符串。"
    },
    "acl": {
      "type": "string",
      "enum": [
        "open",
        "private"
      ],
      "description": "代码库权限可选 open（公开）和 private（私有）。"
    },
    "mirror": {
      "type": "boolean",
      "default": false,
      "description": "是否以镜像方式导入，默认 false。"
    },
    "product": {
      "type": "string",
      "description": "关联产品 ID 字符串，与 GitFox 请求字段保持一致。"
    },
    "provider": {
      "type": "object",
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "GitHub",
            "GitLab",
            "Gitea",
            "Gogs",
            "Subversion"
          ],
          "description": "支持 GitHub、GitLab、Gitea、Gogs 和 Subversion。"
        },
        "id": {
          "type": "integer",
          "description": "GitFox provider ID。"
        },
        "host": {
          "type": "string",
          "description": "第三方服务地址。"
        },
        "slug": {
          "type": "string",
          "description": "第三方代码库标识。"
        },
        "projectID": {
          "type": "string",
          "description": "第三方项目 ID。"
        },
        "token": {
          "type": "string",
          "writeOnly": true,
          "description": "访问第三方服务的 Token。"
        },
        "username": {
          "type": "string",
          "description": "Subversion 用户名。"
        },
        "password": {
          "type": "string",
          "writeOnly": true,
          "description": "Subversion 密码。"
        }
      },
      "required": [
        "type",
        "id",
        "host",
        "slug"
      ],
      "description": "第三方代码库服务信息，按 GitFox 导入接口的格式提供。"
    },
    "members": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "私有代码库成员账号数组。acl 为 private 时必填且非空，账号必须有效、未关闭且不能重复，当前 API 用户会自动加入。该字段只用于禅道成员存储，不发送给 GitFox。"
    }
  },
  "required": [
    "spaceID",
    "name",
    "acl",
    "provider"
  ],
  "example": {
    "spaceID": 10,
    "name": "imported-repo",
    "desc": "Imported by API",
    "acl": "open",
    "mirror": false,
    "product": "12",
    "provider": {
      "type": "GitLab",
      "id": 6,
      "host": "https://gitlab.example.com",
      "slug": "group/project",
      "projectID": "44"
    }
  }
}
```

示例:

```json
{
  "spaceID": 10,
  "name": "imported-repo",
  "desc": "Imported by API",
  "acl": "open",
  "mirror": false,
  "product": "12",
  "provider": {
    "type": "GitLab",
    "id": 6,
    "host": "https://gitlab.example.com",
    "slug": "group/project",
    "projectID": "44"
  }
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`repo`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/import", {
  "spaceID": 10,
  "name": "imported-repo",
  "desc": "Imported by API",
  "acl": "open",
  "mirror": false,
  "product": "12",
  "provider": {
    "type": "GitLab",
    "id": 6,
    "host": "https://gitlab.example.com",
    "slug": "group/project",
    "projectID": "44"
  }
});
```
## 创建代码库 Webhook

同一代码库内的名称必须唯一。自定义事件时需传 triggerEvent=1 和 customEvent。

- SDK 调用：`request("repo/createWebhook", params)`
- HTTP：`POST /repos/{repoID}/webhooks`
- 动作类型：`create`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `repoID` | 代码库 ID，正整数 |

### 查询参数

无查询参数。

### 请求体

请求体必填：是

Schema:

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Webhook 名称，去除首尾空白，同一代码库内不能重复。"
    },
    "targetURL": {
      "type": "string",
      "format": "uri",
      "description": "Webhook 回调地址，必须是合法 URL。"
    },
    "SSL": {
      "type": "boolean",
      "description": "是否校验 HTTPS 证书，省略或传 false 时跳过校验。"
    },
    "key": {
      "type": "string",
      "writeOnly": true,
      "description": "Webhook 签名密钥。"
    },
    "triggerEvent": {
      "type": "integer",
      "enum": [
        0,
        1
      ],
      "default": 0,
      "description": "0 表示发送所有事件，1 表示使用 customEvent 指定的事件。默认 0。"
    },
    "customEvent": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "triggerEvent=1 时必填，自定义事件名称数组。"
    },
    "desc": {
      "type": "string",
      "maxLength": 100,
      "description": "Webhook 描述，最长 100 个字符。"
    }
  },
  "required": [
    "name",
    "targetURL"
  ],
  "example": {
    "name": "Build Hook API",
    "targetURL": "https://example.com/api-hook",
    "SSL": true,
    "triggerEvent": 1,
    "customEvent": [
      "branch_created",
      "tag_created"
    ],
    "desc": "Created through API"
  }
}
```

示例:

```json
{
  "name": "Build Hook API",
  "targetURL": "https://example.com/api-hook",
  "SSL": true,
  "triggerEvent": 1,
  "customEvent": [
    "branch_created",
    "tag_created"
  ],
  "desc": "Created through API"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`webhook`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/createWebhook", {
  "repoID": 1,
  "name": "Build Hook API",
  "targetURL": "https://example.com/api-hook",
  "SSL": true,
  "triggerEvent": 1,
  "customEvent": [
    "branch_created",
    "tag_created"
  ],
  "desc": "Created through API"
});
```
## 获取代码提交详情

data.commit 为提交详情，data.diff 为相对第一个父提交的差异文本。首次提交的 diff 为空字符串。

- SDK 调用：`request("repo/getCommit", params)`
- HTTP：`GET /repos/{repoID}/commits/{revision}`
- 动作类型：`get`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `repoID` | 代码库 ID，正整数 |
| `revision` | 提交 SHA |

### 查询参数

无查询参数。

### 请求体

无请求体。

### 返回值

- 返回形态：`object`
- 对象类型：无统一对象类型
- 结果字段：`custom`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/getCommit", {
  "repoID": 1,
  "revision": "<string>"
});
```
## 编辑代码库

可修改关联产品、描述、私有成员、权限和默认分支。若服务端要求校验所属空间和名称，请在 data 中传入原值，例如 data: { space: 10, name: 'demo' }。

- SDK 调用：`request("repo/update", params)`
- HTTP：`PUT /repos/{repoID}`
- 动作类型：`update`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `repoID` | 代码库 ID，正整数 |

### 查询参数

无查询参数。

### 请求体

请求体必填：是

Schema:

```json
{
  "type": "object",
  "properties": {
    "product": {
      "type": "array",
      "items": {
        "type": "integer",
        "minimum": 1
      },
      "minItems": 1,
      "description": "关联产品 ID 数组。"
    },
    "desc": {
      "type": "string",
      "description": "描述。"
    },
    "members": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "成员账号数组，acl 为 private 时必填且非空。"
    },
    "acl": {
      "type": "string",
      "enum": [
        "open",
        "private"
      ],
      "description": "open 或 private。"
    },
    "defaultBranch": {
      "type": "string",
      "description": "默认分支。"
    }
  },
  "required": [
    "product",
    "acl",
    "defaultBranch"
  ],
  "example": {
    "product": [
      12
    ],
    "desc": "Updated description",
    "members": [
      "alice"
    ],
    "acl": "private",
    "defaultBranch": "main"
  }
}
```

示例:

```json
{
  "product": [
    12
  ],
  "desc": "Updated description",
  "members": [
    "alice"
  ],
  "acl": "private",
  "defaultBranch": "main"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`repo`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/update", {
  "repoID": 1,
  "product": [
    12
  ],
  "desc": "Updated description",
  "members": [
    "alice"
  ],
  "acl": "private",
  "defaultBranch": "main"
});
```
## 修改代码库 Webhook

同时提供 Webhook 名称和回调地址。自定义事件时需传 triggerEvent=1 和 customEvent。

- SDK 调用：`request("repo/updateWebhook", params)`
- HTTP：`PUT /repos/{repoID}/webhooks/{webhookID}`
- 动作类型：`update`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `repoID` | 代码库 ID，正整数 |
| `webhookID` | Webhook ID，正整数 |

### 查询参数

无查询参数。

### 请求体

请求体必填：是

Schema:

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Webhook 名称，去除首尾空白，同一代码库内不能重复。"
    },
    "targetURL": {
      "type": "string",
      "format": "uri",
      "description": "Webhook 回调地址，必须是合法 URL。"
    },
    "SSL": {
      "type": "boolean",
      "description": "是否校验 HTTPS 证书，省略或传 false 时跳过校验。"
    },
    "key": {
      "type": "string",
      "writeOnly": true,
      "description": "Webhook 签名密钥。"
    },
    "triggerEvent": {
      "type": "integer",
      "enum": [
        0,
        1
      ],
      "default": 0,
      "description": "0 表示发送所有事件，1 表示使用 customEvent 指定的事件。默认 0。"
    },
    "customEvent": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "triggerEvent=1 时必填，自定义事件名称数组。"
    },
    "desc": {
      "type": "string",
      "maxLength": 100,
      "description": "Webhook 描述，最长 100 个字符。"
    }
  },
  "required": [
    "name",
    "targetURL"
  ],
  "example": {
    "name": "Updated Hook API",
    "targetURL": "https://example.com/updated-hook",
    "SSL": true,
    "triggerEvent": 1,
    "customEvent": [
      "branch_created",
      "tag_created"
    ],
    "desc": "Updated through API"
  }
}
```

示例:

```json
{
  "name": "Updated Hook API",
  "targetURL": "https://example.com/updated-hook",
  "SSL": true,
  "triggerEvent": 1,
  "customEvent": [
    "branch_created",
    "tag_created"
  ],
  "desc": "Updated through API"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`webhook`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/updateWebhook", {
  "repoID": 1,
  "webhookID": 1,
  "name": "Updated Hook API",
  "targetURL": "https://example.com/updated-hook",
  "SSL": true,
  "triggerEvent": 1,
  "customEvent": [
    "branch_created",
    "tag_created"
  ],
  "desc": "Updated through API"
});
```
## 删除代码库

代码库仍被设计、分支、流水线或制品库引用时无法删除。

- SDK 调用：`request("repo/delete", params)`
- HTTP：`DELETE /repos/{repoID}`
- 动作类型：`delete`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `repoID` | 代码库 ID，正整数 |

### 查询参数

无查询参数。

### 请求体

无请求体。

### 返回值

- 返回形态：`object`
- 对象类型：`repo`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("repo/delete", {
  "repoID": 1
});
```
