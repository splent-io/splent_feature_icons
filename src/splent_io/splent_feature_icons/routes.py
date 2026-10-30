from flask import render_template
from splent_io.splent_feature_icons import icons_bp


@icons_bp.route("/icons", methods=["GET"])
def index():
    return render_template("icons/index.html")
