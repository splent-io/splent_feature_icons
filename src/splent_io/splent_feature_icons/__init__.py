"""The icons every page draws, from icon libraries installed with npm.

The framework draws (splent_framework.icons.icon) and this feature brings
what it draws. Its frontend build writes two sets into assets/dist/icons
(frontend/webpack.extra.js):

- ``lucide``, the default: every icon of lucide-static, with the names
  Feather gave them as aliases, which the features already write;
- ``brands``: the logos of simple-icons the build names (GitHub, ORCID,
  Zenodo...), drawn with ``icon("github", set="brands")``.

At init it registers both, so ``{{ icon("download") }}`` works in every
template. For markup that scripts build after the page loaded, its script
(assets/js/scripts.js, added to every page by the layout.scripts slot)
swaps each <i data-feather="name"> for the same <svg>, from /icons/svg.
"""

import logging
from pathlib import Path

from splent_framework.blueprints.base_blueprint import create_blueprint
from splent_framework.icons import BRAND_ATTRS, LUCIDE_ATTRS, register_icon_set

logger = logging.getLogger(__name__)

icons_bp = create_blueprint(__name__)

#: Where the build writes the sets.
SETS_DIR = Path(__file__).resolve().parent / "assets" / "dist" / "icons"


def init_feature(app):
    lucide = SETS_DIR / "lucide.json"
    if not lucide.is_file():
        # Before the first build of the frontend: icon() leaves placeholders.
        logger.warning(
            "splent_feature_icons: %s is not built yet (splent feature:compile icons); "
            "icons are drawn by the browser until it is.",
            lucide,
        )
        return
    register_icon_set(app, "lucide", lucide, attrs=LUCIDE_ATTRS, default=True)
    register_icon_set(app, "brands", SETS_DIR / "brands.json", attrs=BRAND_ATTRS)


def inject_context_vars(app):
    return {}
