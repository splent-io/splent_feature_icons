"""/icons/svg: the <svg> of the icons a page's scripts named, for the
placeholders they wrote after the server drew the page (assets/js/scripts.js).

GET /icons/svg?names=download,brands:github answers {"download": "<svg ...>",
"brands:github": "<svg ...>"}, the markup icon() draws for each at 24px,
the size feather drew them, "" for a name its set lacks. Public and cacheable: it only reads the icon sets.
"""

import re

from flask import jsonify, request
from splent_framework.icons import has_icon, icon
from splent_io.splent_feature_icons import icons_bp

#: A name of an icon, with its set before a colon or without one.
NAME = re.compile(r"^(?:[a-z0-9-]{1,32}:)?[a-z0-9-]{1,64}$")

#: The most names one request asks for.
MAX_NAMES = 64


@icons_bp.route("/icons/svg", methods=["GET"])
def svg():
    names = [
        name.strip()
        for name in request.args.get("names", "").split(",")
        if name.strip()
    ]
    if (
        not names
        or len(names) > MAX_NAMES
        or not all(NAME.match(name) for name in names)
    ):
        return jsonify(
            {"error": f"names: 1 to {MAX_NAMES} icon names, separated by commas"}
        ), 400
    answer = {}
    for name in dict.fromkeys(names):
        answer[name] = str(icon(name, size=24)) if has_icon(name) else ""
    response = jsonify(answer)
    response.headers["Cache-Control"] = "public, max-age=86400"
    return response
