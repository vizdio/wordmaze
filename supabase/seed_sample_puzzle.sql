insert into public.daily_puzzles (date_key, puzzle)
values (
  current_date,
  '{
    "id": "supabase-seed-today",
    "dateKey": "1970-01-01",
    "title": "Switchback Sprint",
    "size": 9,
    "startWordId": "w1",
    "goalCell": [8, 8],
    "words": [
      { "id": "w1", "text": "maze", "cells": [[0,0],[0,1],[0,2],[0,3]], "nextWordIds": ["w2", "b1"] },
      { "id": "w2", "text": "echo", "cells": [[0,3],[1,3],[2,3],[3,3]], "nextWordIds": ["w3", "b2"] },
      { "id": "w3", "text": "orbit", "cells": [[3,3],[3,4],[3,5],[3,6],[3,7]], "nextWordIds": ["w4", "b3"] },
      { "id": "w4", "text": "trail", "cells": [[3,7],[4,7],[5,7],[6,7],[7,7]], "nextWordIds": ["w5", "b4"] },
      { "id": "w5", "text": "grid", "cells": [[7,7],[7,8],[8,8],[8,7]], "nextWordIds": [] },
      { "id": "b1", "text": "rift", "cells": [[0,3],[0,4],[0,5],[0,6]], "nextWordIds": [] },
      { "id": "b2", "text": "void", "cells": [[3,3],[4,3],[5,3],[6,3]], "nextWordIds": [] },
      { "id": "b3", "text": "trap", "cells": [[3,7],[2,7],[1,7],[0,7]], "nextWordIds": [] },
      { "id": "b4", "text": "mist", "cells": [[7,7],[7,6],[7,5],[7,4]], "nextWordIds": [] }
    ],
    "correctPath": ["w1", "w2", "w3", "w4", "w5"]
  }'::jsonb
)
on conflict (date_key)
do update set puzzle = excluded.puzzle;
