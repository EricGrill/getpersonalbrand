#!/bin/sh
# Apply pending Prisma migrations, then start the Next.js standalone server.
# A failed migration exits non-zero: the container never turns healthy and
# coolify-release rolls back to the previous image.
set -eu
node node_modules/prisma/build/index.js migrate deploy --schema prisma/schema.prisma
exec node server.js
