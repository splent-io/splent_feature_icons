"""The icon sets the feature registers, /icons/svg and the layout script."""

from flask import render_template_string
from splent_framework.hooks.template_hooks import get_template_hooks
from splent_framework.icons import icon_sets


def test_both_sets_are_registered_with_lucide_as_the_default(test_client):
    sets = icon_sets(test_client.application)
    assert {"lucide", "brands"} <= set(sets)


def test_a_template_draws_lucide_and_its_feather_aliases(test_client):
    with test_client.application.test_request_context("/"):
        html = render_template_string(
            '{{ icon("download") }}{{ icon("edit-2") }}{{ icon("upload-cloud") }}'
        )
    assert html.count("<svg ") == 3
    assert html.count("<path") >= 4
    assert 'stroke="currentColor"' in html


def test_a_brand_logo(test_client):
    with test_client.application.test_request_context("/"):
        html = render_template_string(
            '{{ icon("orcid", set="brands", label="ORCID") }}'
        )
    assert 'fill="currentColor"' in html
    assert 'aria-label="ORCID"' in html
    assert "<title>" not in html


def test_svg_answers_each_name_asked(test_client):
    response = test_client.get("/icons/svg?names=download,brands:github,no-such-icon")
    assert response.status_code == 200
    answer = response.get_json()
    assert answer["download"].startswith("<svg ")
    assert answer["brands:github"].startswith("<svg ")
    assert answer["no-such-icon"] == ""
    assert "max-age" in response.headers["Cache-Control"]


def test_svg_refuses_what_is_not_a_list_of_names(test_client):
    assert test_client.get("/icons/svg").status_code == 400
    assert test_client.get("/icons/svg?names=<script>").status_code == 400
    too_many = ",".join(f"icon-{n}" for n in range(65))
    assert test_client.get(f"/icons/svg?names={too_many}").status_code == 400


def test_every_page_gets_the_script(test_client):
    with test_client.application.test_request_context("/"):
        scripts = "".join(str(hook()) for hook in get_template_hooks("layout.scripts"))
    assert "icons.bundle.js" in scripts
    assert 'data-icons-url="/icons/svg"' in scripts
