# 合并请求 (ppm)

合并请求管理，支持获取合并请求列表、创建合并请求、评审合并请求、关闭合并请求、编辑合并请求

## 动作概览

| SDK 动作 | 说明 | 方法 | 路径 |
| --- | --- | --- | --- |
| `list` | 获取合并请求列表 | `GET` | `/ppms` |
| `create` | 创建合并请求 | `POST` | `/ppms` |
| `review` | 评审合并请求 | `POST` | `/ppms/{ppmID}/review` |
| `close` | 关闭合并请求 | `POST` | `/ppms/{ppmID}/close` |
| `update` | 编辑合并请求 | `PUT` | `/ppms/{ppmID}` |

## 获取合并请求列表

默认查询打开的合并请求。可按代码库、空间、项目或执行筛选，传 allRepo=1 可跨代码库查询。

- SDK 调用：`request("ppm/list", params)`
- HTTP：`GET /ppms`
- 动作类型：`list`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

无路径参数。

### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `repoID` | number | 否 |  | 按代码库 ID 筛选。 |
| `mode` | string | 否 | `status` | 筛选模式，默认 status<br>`status` 状态<br>`creator` 创建人<br>`assignee` 指派给 |
| `param` | string | 否 | `opened` | 筛选值，默认 opened。按状态筛选时可传 opened、merged、closed 等。 |
| `objectID` | number | 否 |  | 关联项目或执行 ID。 |
| `orderBy` | string | 否 | `id_desc` | 排序字段和方向，默认 id_desc。 |
| `spaceID` | number | 否 |  | 按代码库空间 ID 筛选。 |
| `allRepo` | number | 否 |  | 传 1 时浏览当前用户可见的全部代码库。 |
| `recPerPage` | number | 否 | `20` | 每页记录数，默认 20。 |
| `pageID` | number | 否 | `1` | 页码，默认 1。 |

### 请求体

无请求体。

### 返回值

- 返回形态：`list`
- 对象类型：`ppm`
- 结果字段：`ppmList`
- 分页字段：`pager`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("ppm/list", {
  "repoID": 1,
  "mode": "status",
  "param": "opened",
  "objectID": 1,
  "orderBy": "id_desc",
  "spaceID": 1,
  "allRepo": 1,
  "recPerPage": "20",
  "pageID": "1"
});
```
## 创建合并请求

提交源分支和目标分支进行评审。存在冲突或不满足合并规则时，服务端会返回失败原因。

- SDK 调用：`request("ppm/create", params)`
- HTTP：`POST /ppms`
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
    "repoID": {
      "type": "integer",
      "minimum": 1,
      "description": "目标代码库 ID。"
    },
    "sourceBranch": {
      "type": "string",
      "description": "源分支名称。"
    },
    "targetBranch": {
      "type": "string",
      "description": "目标分支名称。"
    },
    "title": {
      "type": "string",
      "description": "评审请求标题。"
    },
    "reviewer": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "评审人账号数组。"
    },
    "desc": {
      "type": "string",
      "description": "评审请求描述。"
    }
  },
  "required": [
    "repoID",
    "sourceBranch",
    "targetBranch",
    "title",
    "reviewer"
  ],
  "example": {
    "repoID": 9,
    "title": "New API review request",
    "reviewer": [
      "other"
    ],
    "desc": "Created through API",
    "sourceBranch": "feature/api",
    "targetBranch": "main"
  }
}
```

示例:

```json
{
  "repoID": 9,
  "title": "New API review request",
  "reviewer": [
    "other"
  ],
  "desc": "Created through API",
  "sourceBranch": "feature/api",
  "targetBranch": "main"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`ppm`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("ppm/create", {
  "repoID": 9,
  "title": "New API review request",
  "reviewer": [
    "other"
  ],
  "desc": "Created through API",
  "sourceBranch": "feature/api",
  "targetBranch": "main"
});
```
## 评审合并请求

当前用户须为评审人。拒绝时必须提供 opinion。审批流要求指定下一审批人时，使用 setReviewer。

- SDK 调用：`request("ppm/review", params)`
- HTTP：`POST /ppms/{ppmID}/review`
- 动作类型：`action`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `ppmID` | 合并请求 ID，正整数 |

### 查询参数

无查询参数。

### 请求体

请求体必填：是

Schema:

```json
{
  "type": "object",
  "properties": {
    "decision": {
      "type": "string",
      "enum": [
        "approved",
        "rejected"
      ],
      "description": "approved 表示通过，rejected 表示拒绝。"
    },
    "opinion": {
      "type": "string",
      "description": "评审意见，decision=rejected 时必填。"
    },
    "setReviewer": {
      "type": "string",
      "description": "审批流下一节点审批人，多个账号用逗号分隔，审批节点要求指定时为必填。普通评审不使用该字段。"
    }
  },
  "required": [
    "decision"
  ],
  "example": {
    "decision": "approved",
    "opinion": "Looks good"
  }
}
```

示例:

```json
{
  "decision": "approved",
  "opinion": "Looks good"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`ppm`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("ppm/review", {
  "ppmID": 1,
  "decision": "approved",
  "opinion": "Looks good"
});
```
## 关闭合并请求

- SDK 调用：`request("ppm/close", params)`
- HTTP：`POST /ppms/{ppmID}/close`
- 动作类型：`action`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `ppmID` | 合并请求 ID，正整数 |

### 查询参数

无查询参数。

### 请求体

无请求体。

### 返回值

- 返回形态：`object`
- 对象类型：`ppm`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("ppm/close", {
  "ppmID": 1
});
```
## 编辑合并请求

仅可修改标题和描述。

- SDK 调用：`request("ppm/update", params)`
- HTTP：`PUT /ppms/{ppmID}`
- 动作类型：`update`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `ppmID` | 合并请求 ID，正整数 |

### 查询参数

无查询参数。

### 请求体

请求体必填：是

Schema:

```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "评审请求标题。"
    },
    "desc": {
      "type": "string",
      "description": "评审请求描述。"
    }
  },
  "required": [
    "title"
  ],
  "example": {
    "title": "Updated review request",
    "desc": "Updated through API"
  }
}
```

示例:

```json
{
  "title": "Updated review request",
  "desc": "Updated through API"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`ppm`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("ppm/update", {
  "ppmID": 1,
  "title": "Updated review request",
  "desc": "Updated through API"
});
```
