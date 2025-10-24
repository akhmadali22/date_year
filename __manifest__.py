# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.
{
    "name": "Date Year Widget",
    'summary': "Module for year picker 💫",
    'description': "How to use:\n 1. Add widget='date_year' on date field in form view.\n 2. Enjoy year picker widget 🎉",
    "author": "Akhmad Ali",
    "category": "Web",
    'version': '17.0.1',
    'license': 'LGPL-3',
    "depends": ["web"],
    "data": [
    ],
    "assets": {
        "web.assets_backend": [
            "date_year/static/src/js/date_year_widget.js",
        ],
    },
    "installable": True,
    "auto_install": False,
    "application": True,
}
