/* =========================================================
   ALBUM TABLIC — FORMULARZ KARTY
   album-form.js

   Obsługa wyboru departamentu dla francuskich tablic.
   ========================================================= */

/* =========================================================
   FRANCJA — WYBÓR DEPARTAMENTU
   ========================================================= */

function createFrenchDepartmentSelect() {

    const countrySelect =
        document.getElementById(
            "sticker-country"
        );


    const plateInput =
        document.getElementById(
            "sticker-plate"
        );

    const ownerSelect = document.getElementById("sticker-owner");


    if (
        !countrySelect ||
        !plateInput
    ) {

        return;

    }


    let existing =
        document.getElementById(
            "french-department-wrapper"
        );


    if (
        countrySelect.value !== "FR" ||
        (ownerSelect && ownerSelect.value === "other")
    ) {

        if (existing) {
            existing.remove();
        }

        return;

    }


    if (existing) {
        return;
    }


    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.id =
        "french-department-wrapper";


    wrapper.className =
        "french-department-wrapper";


    const label =
        document.createElement(
            "label"
        );


    label.textContent =
        "DEPARTAMENT";


    label.setAttribute(
        "for",
        "french-department"
    );


    const select =
        document.createElement(
            "select"
        );


    select.id =
        "french-department";


    select.name =
        "french-department";


    const emptyOption =
        document.createElement(
            "option"
        );


    emptyOption.value =
        "";


    emptyOption.textContent =
        "— WYBIERZ DEPARTAMENT —";


    select.appendChild(
        emptyOption
    );


    if (
        typeof FRANCJA_KODY !==
        "undefined"
    ) {

        const codes =
            Object.keys(
                FRANCJA_KODY
            ).sort(
                function (a, b) {

                    return a.localeCompare(
                        b,
                        "fr",
                        {
                            numeric: true
                        }
                    );

                }
            );


        codes.forEach(
            function (code) {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    code;


                option.textContent =
                    code +
                    " — " +
                    FRANCJA_KODY[code];


                select.appendChild(
                    option
                );

            }
        );

    }


    wrapper.appendChild(
        label
    );


    wrapper.appendChild(
        select
    );


    const countryField =
        countrySelect.parentElement;


    if (
        countryField &&
        countryField.parentElement
    ) {

        countryField.parentElement.insertBefore(
            wrapper,
            plateInput.parentElement
        );

    }


    select.addEventListener(
        "change",
        function () {

            const plate =
                plateInput.value.trim();


            if (!plate) {
                return;
            }


            findCity(
                "FR",
                plate,
                select.value
            );

        }
    );

}
