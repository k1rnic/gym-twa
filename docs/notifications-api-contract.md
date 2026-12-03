# Контракт уведомлений

Источник истины — OpenAPI: типы генерируются в
`src/shared/api/model/endpoints.ts` (`bun run api:extract`).
Моков уведомлений в проекте нет — фронт всегда ходит в реальный API.

## Типы уведомлений

Backend `NotificationType` → frontend `NotificationKind`
(маппинг: `src/entities/notification/model/types.ts`):

| Backend | Frontend | Кто получает | Когда |
| --- | --- | --- | --- |
| `join_request` | `join_request` | тренер | ученик отправил заявку на прикрепление |
| `task_group_planned` | `workout_assigned` | ученик | тренер создал тренировку |
| `task_group_finished` | `workout_completed` | тренер | ученик завершил тренировку |
| `close_join_request` (`status=accepted`) | `join_request_accepted` | ученик | тренер принял заявку |
| `close_join_request` (`status=rejected`) | `join_request_rejected` | ученик | тренер отклонил заявку |
| `master_terminated_relationship` | `master_terminated_relationship` | ученик | тренер открепил ученика |
| `gymer_terminated_relationship` | `gymer_terminated_relationship` | тренер | ученик открепился |

Текст уведомления собирается на фронте из i18n
(`public/locales/*.json` → `notifications.types`), бэк отдаёт только данные.

## Эндпоинты

| Метод | Путь | Назначение |
| --- | --- | --- |
| GET | `/gym/notification/recipient/{user_id}/unread_count` | число непрочитанных |
| GET | `/gym/notification/recipient/{user_id}?is_read&notification_type&limit&skip` | постраничная лента |
| PUT | `/gym/notification/mark_as_read/` | пометить прочитанными (батч) |
| POST | `/gym/notification/join_master` | отправить заявку |
| POST | `/gym/notification/close_join_request/{notification_id}?accept_flg=` | принять/отклонить заявку |

`limit` — 1…100. Отдельного endpoint «прочитать всё» нет: `markAllRead`
собирает все непрочитанные id постранично и отправляет их одним/несколькими
батчами в `mark_as_read`.

## Ответ ленты

```jsonc
// GET /gym/notification/recipient/{user_id}
{
  "items": [
    {
      "notification_id": 12,
      "notification_type": "task_group_planned",
      "recipient": 555,
      "sender": 201,
      "is_read": false,
      "created_dttm": "2026-11-13T10:12:00Z",
      "message": null,
      "payload": { "task_group_id": 302 },
      "sender_user": { "user_id": 201, "first_name": "Дмитрий", "last_name": "Ковалёв" }
    }
  ],
  "total": 42,
  "limit": 20,
  "skip": 0
}
```

`payload` — только контекст для deep link:

| Поле | Тип | Где нужен |
| --- | --- | --- |
| `task_group_id` | int | маршрут тренировки |
| `status` | `accepted` \| `rejected` | выбор frontend kind для `close_join_request` |

`gymer_id`/`master_id`/`workout_title` бэкенд не отдаёт. Идентификаторы для
переходов берутся из `sender_user`:

- ученик → `/profile/gymmers/{sender_user.user_id}`
- тренер → `/profile/masters/{sender_user.master.master_id}`
- тренировка → `/workouts/{gymer_id}/{status}/{task_group_id}`,
  где `gymer_id` берётся из `sender_user.gymer.gymer_id` или из текущего viewer.
