"""The script that draws the icons scripts add after the page loaded
(assets/js/scripts.js), on every page, through the layout.scripts slot."""

from flask import render_template
from splent_framework.hooks.template_hooks import register_template_hook


def icons_scripts():
    return render_template("hooks/icons_scripts.html")


register_template_hook("layout.scripts", icons_scripts)
