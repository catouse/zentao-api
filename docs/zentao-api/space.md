# 代码库空间 (space)

代码库空间管理，支持获取代码库空间列表、获取代码库空间成员列表、创建代码库空间、获取代码库空间详情、修改代码库空间、删除代码库空间、移除代码库空间成员、维护代码库空间成员

## 动作概览

| SDK 动作 | 说明 | 方法 | 路径 |
| --- | --- | --- | --- |
| `list` | 获取代码库空间列表 | `GET` | `/spaces` |
| `members` | 获取代码库空间成员列表 | `GET` | `/spaces/{spaceID}/members` |
| `create` | 创建代码库空间 | `POST` | `/spaces` |
| `get` | 获取代码库空间详情 | `GET` | `/spaces/{spaceID}` |
| `update` | 修改代码库空间 | `PUT` | `/spaces/{spaceID}` |
| `delete` | 删除代码库空间 | `DELETE` | `/spaces/{spaceID}` |
| `removeMember` | 移除代码库空间成员 | `DELETE` | `/spaces/{spaceID}/members/{account}` |
| `manageMembers` | 维护代码库空间成员 | `PUT` | `/spaces/{spaceID}/members` |

## 获取代码库空间列表

需 space.browse 权限，按空间 ID 降序排列；先按当前用户权限过滤，再分页。

- SDK 调用：`request("space/list", params)`
- HTTP：`GET /spaces`
- 动作类型：`list`
- 最低禅道版本：`22.7` / `biz13.7` / `max8.7` / `ipd5.7`

### 路径参数

无路径参数。

### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `pageID` | number | 否 | `1` | 页码，从 1 开始的正整数 |
| `recPerPage` | number | 否 | `20` | 每页条数，范围 1～100 |

### 请求体

无请求体。

### 返回值

- 返回形态：`list`
- 对象类型：`space`
- 结果字段：`spaces`
- 分页字段：`pager`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("space/list", {
  "pageID": 1,
  "recPerPage": 20
});
```
## 获取代码库空间成员列表

返回管理员和普通成员。id 是行号，移除成员时使用 account。

- SDK 调用：`request("space/members", params)`
- HTTP：`GET /spaces/{spaceID}/members`
- 动作类型：`list`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `spaceID` | 空间ID |

### 查询参数

无查询参数。

### 请求体

无请求体。

### 返回值

- 返回形态：`list`
- 对象类型：`spacemember`
- 结果字段：`members`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("space/members", {
  "spaceID": 1
});
```
## 创建代码库空间

创建者会自动成为空间管理员。空间代号必须唯一，创建后不可更改。

- SDK 调用：`request("space/create", params)`
- HTTP：`POST /spaces`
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
    "name": {
      "type": "string",
      "description": "空间名称，去除首尾空白后不能为空。"
    },
    "code": {
      "type": "string",
      "description": "空间唯一标识，去除首尾空白后不能为空，不允许包含大写字母。"
    },
    "manager": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "uniqueItems": true,
      "description": "管理员账号数组，账号必须有效且未删除、不能重复，创建者会自动加入管理员。"
    },
    "desc": {
      "type": "string",
      "default": "",
      "description": "空间描述，默认空字符串。"
    },
    "acl": {
      "type": "string",
      "enum": [
        "open",
        "private"
      ],
      "default": "open",
      "description": "访问控制可选 open（公开）和 private（私有），默认 open。"
    },
    "auth": {
      "type": "string",
      "enum": [
        "extend",
        "reset"
      ],
      "default": "extend",
      "description": "权限模式可选 extend（继承全局）和 reset（独立授权）。默认 extend。"
    }
  },
  "required": [
    "name",
    "code"
  ],
  "example": {
    "name": "研发空间",
    "code": "dev",
    "manager": [
      "alice"
    ],
    "desc": "研发团队代码库空间",
    "acl": "private",
    "auth": "extend"
  }
}
```

示例:

```json
{
  "name": "研发空间",
  "code": "dev",
  "manager": [
    "alice"
  ],
  "desc": "研发团队代码库空间",
  "acl": "private",
  "auth": "extend"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`space`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("space/create", {
  "name": "研发空间",
  "code": "dev",
  "manager": [
    "alice"
  ],
  "desc": "研发团队代码库空间",
  "acl": "private",
  "auth": "extend"
});
```
## 获取代码库空间详情

返回空间信息和账号列表，manager 为管理员，member 为普通成员。

- SDK 调用：`request("space/get", params)`
- HTTP：`GET /spaces/{spaceID}`
- 动作类型：`get`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `spaceID` | 空间ID |

### 查询参数

无查询参数。

### 请求体

无请求体。

### 返回值

- 返回形态：`object`
- 对象类型：`space`
- 结果字段：`space`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("space/get", {
  "spaceID": 1
});
```
## 修改代码库空间

空间代号只能沿用原值。需要保留未传字段时，可设置 autoFill 为 true。

- SDK 调用：`request("space/update", params)`
- HTTP：`PUT /spaces/{spaceID}`
- 动作类型：`update`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `spaceID` | 空间ID |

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
      "description": "空间名称。"
    },
    "code": {
      "type": "string",
      "description": "空间唯一标识，创建后不可修改，可省略或传入当前值。"
    },
    "manager": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "uniqueItems": true,
      "description": "管理员账号数组，账号必须有效且未删除、不能重复。"
    },
    "desc": {
      "type": "string",
      "description": "空间描述。"
    },
    "acl": {
      "type": "string",
      "enum": [
        "open",
        "private"
      ],
      "description": "访问控制可选 open（公开）和 private（私有）。"
    },
    "auth": {
      "type": "string",
      "enum": [
        "extend",
        "reset"
      ],
      "description": "权限模式可选 extend（继承全局）和 reset（独立授权）。"
    }
  },
  "required": [
    "name"
  ],
  "example": {
    "name": "研发空间",
    "code": "dev",
    "manager": [
      "alice"
    ],
    "desc": "更新后的空间描述",
    "acl": "private",
    "auth": "extend"
  }
}
```

示例:

```json
{
  "name": "研发空间",
  "code": "dev",
  "manager": [
    "alice"
  ],
  "desc": "更新后的空间描述",
  "acl": "private",
  "auth": "extend"
}
```

### 返回值

- 返回形态：`object`
- 对象类型：`space`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("space/update", {
  "spaceID": 1,
  "name": "研发空间",
  "code": "dev",
  "manager": [
    "alice"
  ],
  "desc": "更新后的空间描述",
  "acl": "private",
  "auth": "extend"
});
```
## 删除代码库空间

空间中仍有代码库或制品库时无法删除。

- SDK 调用：`request("space/delete", params)`
- HTTP：`DELETE /spaces/{spaceID}`
- 动作类型：`delete`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `spaceID` | 空间ID |

### 查询参数

无查询参数。

### 请求体

无请求体。

### 返回值

- 返回形态：`object`
- 对象类型：`space`

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("space/delete", {
  "spaceID": 1
});
```
## 移除代码库空间成员

移除普通成员及其在该空间的权限组和代码库成员关系，保留空间管理员。

- SDK 调用：`request("space/removeMember", params)`
- HTTP：`DELETE /spaces/{spaceID}/members/{account}`
- 动作类型：`delete`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `spaceID` | 空间ID |
| `account` | 普通成员账号 |

### 查询参数

无查询参数。

### 请求体

无请求体。

### 返回值

- 返回形态：`object`
- 对象类型：无统一对象类型

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("space/removeMember", {
  "spaceID": 1,
  "account": "<string>"
});
```
## 维护代码库空间成员

提交完整的普通成员名单，未列出的普通成员将被移除。account、role、group 和 repo 的下标一一对应，每个成员的权限组和私有代码库分别用 ID 数组表示。管理员不受影响。

- SDK 调用：`request("space/manageMembers", params)`
- HTTP：`PUT /spaces/{spaceID}/members`
- 动作类型：`action`
- 最低禅道版本：`23.1` / `biz14.1` / `max9.1` / `ipd6.1`

### 路径参数

| 参数 | 说明 |
| --- | --- |
| `spaceID` | 空间ID |

### 查询参数

无查询参数。

### 请求体

请求体必填：是

Schema:

```json
{
  "type": "object",
  "properties": {
    "account": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "uniqueItems": true,
      "description": "成员账号数组，按行与 role、group、repo 对应，账号必须有效且未删除。"
    },
    "role": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "member"
        ]
      },
      "description": "成员角色数组，只能为 member，空间管理员不能通过该接口维护。"
    },
    "group": {
      "type": "array",
      "items": {
        "type": "array",
        "items": {
          "type": "integer",
          "minimum": 1
        },
        "uniqueItems": true
      },
      "description": "每行成员所属权限组 ID 数组，ID 必须存在于当前空间且不能重复。"
    },
    "repo": {
      "type": "array",
      "items": {
        "type": "array",
        "items": {
          "type": "integer",
          "minimum": 1
        },
        "uniqueItems": true
      },
      "description": "每行成员可访问代码库 ID 数组，ID 必须对应当前空间的私有代码库且不能重复。"
    }
  },
  "required": [
    "account",
    "role",
    "group",
    "repo"
  ],
  "example": {
    "account": [
      "dev1",
      "dev2"
    ],
    "role": [
      "member",
      "member"
    ],
    "group": [
      [
        3
      ],
      []
    ],
    "repo": [
      [
        5
      ],
      []
    ]
  }
}
```

示例:

```json
{
  "account": [
    "dev1",
    "dev2"
  ],
  "role": [
    "member",
    "member"
  ],
  "group": [
    [
      3
    ],
    []
  ],
  "repo": [
    [
      5
    ],
    []
  ]
}
```

### 返回值

- 返回形态：`object`
- 对象类型：无统一对象类型

### SDK 示例

```ts
import { request } from 'zentao-api';

const result = await request("space/manageMembers", {
  "spaceID": 1,
  "account": [
    "dev1",
    "dev2"
  ],
  "role": [
    "member",
    "member"
  ],
  "group": [
    [
      3
    ],
    []
  ],
  "repo": [
    [
      5
    ],
    []
  ]
});
```
