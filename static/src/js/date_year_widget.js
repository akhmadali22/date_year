/** @odoo-module **/
import { registry } from "@web/core/registry";
import { Component, useRef } from "@odoo/owl";
import { standardFieldProps } from "@web/views/fields/standard_field_props";
import { xml } from "@odoo/owl";

function numberRange(a, b) {
    const arr = [];
    for (let i = a; i < b; i++) arr.push(i);
    return arr;
}
function getStartOfDecade(year) {
    return Math.floor(year / 10) * 10;
}

export class DateYearField extends Component {
    static template = xml/* xml */ `
        <div class="o_date_year_field" style="position: relative; display: inline-block;">
        <input
            t-ref="input"
            type="text"
            class="o_input"
            t-att-value="props.record.data[props.name] || ''"
            readonly="readonly"
            placeholder="Pilih Tahun"
            t-on-click="onInputClick"
        />
    </div>
    `;

    static props = {
        ...standardFieldProps,
    };

    setup() {
        this.inputRef = useRef("input");
        this.popover = null;
        this._onDocumentClick = this._onDocumentClick.bind(this);
    }

    onInputClick() {
        if (!this.popover) {
            this._openPopover();
        } else {
            this._closePopover();
        }
    }

    _openPopover() {
        const input = this.inputRef.el;
        const valueYear = parseInt(this.props.value, 10);
        const initialYear = Number.isFinite(valueYear)
            ? valueYear
            : new Date().getFullYear();
        this.currentDecadeStart = getStartOfDecade(initialYear);

        this.popover = document.createElement("div");
        this.popover.className = "o_date_year_popover o_panel o_shadow";
        Object.assign(this.popover.style, {
            position: "absolute",
            zIndex: 9999,
            minWidth: "200px",
            padding: "8px",
            background: "white",
            borderRadius: "6px",
            boxSizing: "border-box",
        });

        this._renderPopover();

        const rect = input.getBoundingClientRect();
        this.popover.style.left = `${rect.left + window.scrollX}px`;
        this.popover.style.top = `${rect.bottom + window.scrollY + 6}px`;

        document.body.appendChild(this.popover);
        document.addEventListener("click", this._onDocumentClick, true);
    }

    _closePopover() {
        if (this.popover) {
            document.removeEventListener("click", this._onDocumentClick, true);
            this.popover.remove();
            this.popover = null;
        }
    }

    _onDocumentClick(ev) {
        const path = ev.composedPath ? ev.composedPath() : ev.path || [];
        if (!path.includes(this.popover) && !path.includes(this.inputRef.el)) {
            this._closePopover();
        }
    }

    _renderPopover() {
        if (!this.popover) return;
        this.popover.innerHTML = "";

        const header = document.createElement("div");
        Object.assign(header.style, {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "6px",
        });

        const btnPrev = document.createElement("button");
        btnPrev.type = "button";
        btnPrev.className = "btn btn-sm";
        btnPrev.innerText = "<";
        btnPrev.onclick = (e) => {
            e.stopPropagation();
            this.currentDecadeStart -= 10;
            this._renderPopover();
        };

        const title = document.createElement("div");
        title.style.fontWeight = "600";
        title.innerText = `${this.currentDecadeStart} - ${
            this.currentDecadeStart + 9
        }`;

        const btnNext = document.createElement("button");
        btnNext.type = "button";
        btnNext.className = "btn btn-sm";
        btnNext.innerText = ">";
        btnNext.onclick = (e) => {
            e.stopPropagation();
            this.currentDecadeStart += 10;
            this._renderPopover();
        };

        header.appendChild(btnPrev);
        header.appendChild(title);
        header.appendChild(btnNext);
        this.popover.appendChild(header);

        const grid = document.createElement("div");
        Object.assign(grid.style, {
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "6px",
        });

        const years = numberRange(
            this.currentDecadeStart - 1,
            this.currentDecadeStart + 11
        );
        years.forEach((yr) => {
            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = "o_date_year_cell btn";
            Object.assign(cell.style, {
                padding: "8px",
                borderRadius: "4px",
                textAlign: "center",
                cursor: "pointer",
            });
            cell.innerText = String(yr);

            const isOutOfRange =
                yr < this.currentDecadeStart ||
                yr >= this.currentDecadeStart + 10;
            if (isOutOfRange) cell.style.opacity = 0.6;

            cell.onclick = (ev) => {
                ev.stopPropagation();
                const changes = { [this.props.name]: String(yr) };

                if (this.props.record && this.props.record.update) {
                    this.props.record.update(changes);
                } else if (this.props.update) {
                    this.props.update(changes);
                }

                // force refresh
                this.props.value = String(yr);
                this.render(true);
                this._closePopover();
            };

            if (String(yr) === (this.props.value || "")) {
                cell.style.background = "#d1cee0";
                cell.style.color = "black";
            } else {
                cell.style.background = "transparent";
            }

            grid.appendChild(cell);
        });

        this.popover.appendChild(grid);

        const footer = document.createElement("div");
        Object.assign(footer.style, {
            marginTop: "8px",
            display: "flex",
            justifyContent: "flex-end",
        });

        const btnClear = document.createElement("button");
        btnClear.type = "button";
        btnClear.className = "btn btn-sm btn-secondary";
        btnClear.innerText = "Clear";
        btnClear.onclick = (e) => {
            e.stopPropagation();
            const changes = { [this.props.name]: "" };
            if (this.props.record && this.props.record.update) {
                this.props.record.update(changes);
            } else if (this.props.update) {
                this.props.update(changes);
            }
            this.props.value = "";
            this.render(true);
            this._closePopover();
        };

        footer.appendChild(btnClear);
        this.popover.appendChild(footer);
    }

    onWillUnmount() {
        this._closePopover();
    }
}

registry.category("fields").add("date_year", {
    component: DateYearField,
    displayName: "Year Picker",
    supportedTypes: ["char"],
});