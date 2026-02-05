(function ($) {
    $.fn.ezMark = function (options) {
        options = options || {};
        var defaultOpt = {
            checkboxCls: options.checkboxCls || "ez-checkbox",
            radioCls: options.radioCls || "ez-radio",
            checkedCls: options.checkedCls || "ez-checked",
            selectedCls: options.selectedCls || "ez-selected",
            hideCls: "ez-hide",
        };
        return this.each(function () {
            var $this = $(this);
            var wrapTag =
                $this.attr("type") == "checkbox"
                    ? '<div class="' + defaultOpt.checkboxCls + '">'
                    : '<div class="' + defaultOpt.radioCls + '">';
            if ($this.attr("type") == "checkbox") {
                $this
                    .addClass(defaultOpt.hideCls)
                    .wrap(wrapTag)
                    .click(function () {
                        if ($(this).is(":checked")) {
                            $(this).parent().addClass(defaultOpt.checkedCls);
                        } else {
                            $(this).parent().removeClass(defaultOpt.checkedCls);
                        }
                    });
                if ($this.is(":checked")) {
                    $this.parent().addClass(defaultOpt.checkedCls);
                }
                $this.blur(function () {
                    $(this).parent().removeClass("focus");
                });
                $this.focus(function () {
                    $(this).parent().addClass("focus");
                });
            } else if ($this.attr("type") == "radio") {
                $this
                    .addClass(defaultOpt.hideCls)
                    .wrap(wrapTag)
                    .click(function () {
                        $('input[name="' + $(this).attr("name") + '"]').each(function () {
                            if ($(this).is(":checked")) {
                                $(this).parent().addClass(defaultOpt.selectedCls);
                            } else {
                                $(this).parent().removeClass(defaultOpt.selectedCls);
                            }
                        });
                    });
                if ($this.is(":checked")) {
                    $this.parent().addClass(defaultOpt.selectedCls);
                }
            }
        });
    };
})(jQuery); /*})'"*/
/**
 * @author: tom.bran[]gmail-com
 * @version: 0.9.8
 * edited: August '10
 * plugin name: CarouSlide
 */
(function ($) {
    $.fn.CarouSlide = function (userConfig) {
        $.fn.CarouSlide.config = {
            slideTime: 5000,
            animTime: 1000,
            autoAnim: false,
            animInfinity: false,
            alwaysNext: false,
            animType: "fade",
            showSlideNav: true,
            showBackNext: false,
            showPauseButton: false,
            sliderHolder: ".slider-holder",
            navContainer: ".slider-nav",
            hoverLinks: false,
            easingStyle: null,
        };
        function methods() {
            this.props = {};
            var $m = this;
            this.gotoSlide = function (pos, direct, dir) {
                pos = parseInt(pos);
                if (pos != $m.props.currentSlide) {
                    $m.props.animReady = false;
                    $m.props.prevSlide = $m.props.currentSlide;
                    $m.props.direction = dir;
                    $m.props.direct = direct;
                    $m.props.animQueue = null;
                    $m.props.oldPos = $m.props.currentSlide;
                    $m.props.newPos = null;
                    if ($m.props.direct) {
                        if ($m.props.autoAnim && $m.props.animState == "play") {
                            $m.resetTimer();
                        }
                        $m.props.currentSlide = pos;
                    } else {
                        $m.props.currentSlide += dir;
                        if ($m.props.currentSlide >= $m.props.sCount) {
                            $m.props.currentSlide = pos = 0;
                        }
                        if ($m.props.currentSlide < 0) {
                            $m.props.currentSlide = pos = $m.props.sCount - 1;
                        }
                    }
                    if ($m.props.showSlideNav) {
                        $m.setNavActive($m.props.currentSlide);
                    }
                    switch ($m.props.animType) {
                        case "none":
                            newPos = $m.slideAnimSetup($m.props.sWidth, "right", pos);
                            $m.props.sUL.css({ right: newPos + "px" });
                            $m.props.direct = null;
                            $m.props.animReady = true;
                            break;
                        case "slide":
                            newPos = $m.slideAnimSetup($m.props.sWidth, "right", pos);
                            $m.props.sUL.animate(
                                { right: newPos + "px" },
                                $m.props.animTime,
                                $m.props.easingStyle,
                                $m.transAnimCallback
                            );
                            break;
                        case "slide-vertical":
                            newPos = $m.slideAnimSetup($m.props.sHeight, "top", pos);
                            $m.props.sUL.animate(
                                { top: newPos + "px" },
                                $m.props.animTime,
                                $m.props.easingStyle,
                                $m.transAnimCallback
                            );
                            break;
                        case "fade":
                            var $current = $m.props.sUL.find(
                                "> li:eq(" + $m.props.currentSlide + ")"
                            );
                            var $prev = $m.props.sUL.find("> li:eq(" + $m.props.prevSlide + ")");
                            $current
                                .css("z-index", "100")
                                .animate({ opacity: "1" }, $m.props.animTime, $m.transAnimCallback);
                            $prev.css("z-index", "10");
                            if ($m.props.prevSlide !== null) {
                                setTimeout(function () {
                                    $prev.css("opacity", "0");
                                }, $m.props.animTime);
                            }
                            break;
                        default:
                    }
                }
            };
            this.slideAnimSetup = function (dim, dir, pos) {
                var output;
                var minus = dir == "top" ? 0 : 1;
                if ($m.props.animInfinity) {
                    if ($m.props.direct) {
                        $m.resetAllSlidePositions();
                        $m.props.sUL.css(dir, -(dim * $m.props.oldPos) + "px");
                        output = -(dim * $m.props.currentSlide);
                    } else {
                        output = -dim + dim * -$m.props.direction;
                    }
                } else if ($m.props.alwaysNext) {
                    $(".s-id-" + $m.props.oldPos, $m.props.sUL)
                        .remove()
                        .prependTo($m.props.sUL);
                    $(".s-id-" + $m.props.currentSlide, $m.props.sUL)
                        .remove()
                        .insertAfter($(".s-id-" + $m.props.oldPos, $m.props.sUL));
                    var listItem = $(".s-id-" + $m.props.oldPos, $m.props.sUL);
                    $m.props.sUL.css(dir, "0px");
                    output = $m.props.sUL.css(dir).split("px")[0] - dim;
                } else {
                    output = dim * -pos;
                }
                return output;
            };
            this.transAnimCallback = function () {
                if ($m.props.animInfinity) {
                    if ($m.props.direct) {
                        $m.setSlideOrder($m.props.currentSlide);
                    }
                    if ($m.props.direction == 1) {
                        var firstSlide = $(".slide:first", $m.props.sUL);
                        firstSlide.remove().appendTo($m.props.sUL);
                    } else if ($m.props.direction == -1) {
                        var lastSlide = $(".slide:last", $m.props.sUL);
                        lastSlide.remove().prependTo($m.props.sUL);
                    }
                    if ($m.props.animType == "slide") {
                        $m.props.sUL.css("right", -$m.props.sWidth + "px");
                    }
                    if ($m.props.animType == "slide-vertical") {
                        $m.props.sUL.css("top", -$m.props.sHeight + "px");
                    }
                }
                $m.props.direct = null;
                $m.props.animReady = true;
                if ($m.props.animQueue !== null) {
                    $m.gotoSlide($m.props.animQueue, true, null);
                }
            };
            this.setNavActive = function (id) {
                $("li", $m.props.navContainer).removeClass("active");
                $("> li:eq(" + id + ")", $m.props.navContainer).addClass("active");
            };
            this.timerFunc = function () {
                $m.gotoSlide($m.props.currentSlide + 1, false, 1);
            };
            this.resetTimer = function (startNow) {
                clearInterval($m.props.timer);
                $m.props.timer = setInterval($m.timerFunc, $m.props.slideTime + $m.props.animTime);
                if (startNow) {
                    $m.timerFunc();
                }
            };
            this.resetAllSlidePositions = function () {
                for (var i = 0; i < $m.props.sCount; i++) {
                    $(".s-id-" + i, $m.props.sUL)
                        .remove()
                        .appendTo($m.props.sUL);
                }
            };
            this.setSlideOrder = function (focusOn) {
                var firstSlide = focusOn - 1 < 0 ? $m.props.sCount - 1 : focusOn - 1;
                for (var i = 0; i < $m.props.sCount; i++) {
                    var thisSlide = firstSlide + i;
                    if (thisSlide >= $m.props.sCount) {
                        thisSlide -= $m.props.sCount;
                    }
                    $(".s-id-" + thisSlide, $m.props.sUL)
                        .remove()
                        .appendTo($m.props.sUL);
                }
            };
            this.buildBackNextLinks = function () {
                var backNextNav = '<ul class="slideshow-back-next">';
                backNextNav += '<li class="back-button"><a href="javascript:;">Back</a></li>';
                backNextNav += '<li class="next-button"><a href="javascript:;">Next</a></li>';
                backNextNav += "</ul>";
                $($m.props.sContainer).append(backNextNav);
            };
            this.buildPauseButton = function () {
                var pauseButton =
                    '<p class="pause-button playing"><a href="javascript:;">Pause</a></p>';
                $($m.props.sContainer).append(pauseButton);
            };
            this.buildNav = function () {
                var $nav = $m.props.sUL.after('<ul class="' + $m.props.navContainerTitle + '" />');
                var $slides = $m.props.sUL.find("> li");
                var slideNavContent = "";
                for (var i = 0; i < $m.props.sCount; i++) {
                    var ref = $slides.attr("id");
                    slideNavContent += '<li><a href="#' + ref + '">Slide ' + (i + 1) + "</a></li>";
                }
                $("." + $m.props.navContainerTitle, $m.props.sContainer).append(slideNavContent);
            };
            this.init = function (root) {
                $m.props.sContainer = root;
                $($m.props.sliderHolder, $m.props.sContainer).wrap(
                    "<div class='slider-wrapper' />"
                );
                $m.props.sWrapper = $(".slider-wrapper", root);
                $("> ul", $m.props.sWrapper).addClass("s-active " + $m.props.animType);
                $m.props.timer = null;
                $m.props.prevSlide = null;
                $m.props.currentSlide = 0;
                $m.props.backNextContainer = ".slideshow-back-next";
                $m.props.pauseContainer = ".pause-button";
                $m.props.sRef = $($(".CarouSlide")).index($m.props.sContainer);
                $m.props.animReady = true;
                $m.props.animState = !$m.props.autoAnim ? "pause" : "play";
                $m.props.sUL = $(".s-active", $m.props.sWrapper);
                $m.props.sUL.find("> li", $m.props.sWrapper).each(function (id) {
                    $(this)
                        .addClass("slide")
                        .addClass("s-id-" + id);
                });
                $m.props.sCount = $(".s-active > li", $m.props.sWrapper).size();
                $m.props.sWidth = $(".s-active > li", $m.props.sWrapper).outerWidth();
                $m.props.sHeight = $(".s-active > li", $m.props.sWrapper).outerHeight();
                $m.props.navContainerTitle = $m.props.navContainer.split(".")[1];
                if ($m.props.hoverLinks == true) {
                    $m.props.animType = "none";
                }
                if (
                    $m.props.showSlideNav &&
                    !$m.props.sContainer.find($m.props.navContainer).size()
                ) {
                    $m.buildNav();
                }
                $m.props.navContainer = $m.props.sContainer.find($m.props.navContainer);
                if ($m.props.animType == "none") {
                    $m.props.animInfinity = false;
                    $m.props.alwaysNext = false;
                } else {
                    $m.props.hoverLinks = false;
                }
                if ($m.props.alwaysNext && $m.props.animType == "fade") {
                    $m.props.animType = "slide";
                }
                if ($m.props.animType == "fade" && ($m.props.animInfinity || $m.props.alwaysNext)) {
                    $m.props.animInfinity = false;
                    $m.props.alwaysNext = false;
                }
                if ($m.props.alwaysNext && $m.props.animInfinity) {
                    alert(
                        "DEVELOPER NOTICE:\n\nProperties 'alwaysNext' and 'aninInfinity' cannot both be active.\n'animInfinity' has been disabled."
                    );
                    $m.props.animInfinity = false;
                }
                if ($m.props.animInfinity) {
                    $(".slide:last", $m.props.sUL).remove().prependTo($m.props.sUL);
                }
                if ($m.props.showSlideNav) {
                    $("> li:first", $m.props.navContainer).addClass("active");
                } else {
                    $($m.props.navContainer).hide();
                }
                if ($m.props.autoAnim && $m.props.showPauseButton) {
                    $m.buildPauseButton();
                }
                if ($m.props.showBackNext) {
                    $m.buildBackNextLinks();
                }
                switch ($m.props.animType) {
                    case "fade":
                        $("> li", $m.props.sUL).css({
                            opacity: "0",
                            position: "absolute",
                            right: 0,
                            top: 0,
                            "z-index": 10,
                        });
                        $("> li:first", $m.props.sUL).css({ "z-index": "100", opacity: "1" });
                        break;
                    case "none":
                        $(".s-active", $m.props.sWrapper).width(
                            $m.props.sWidth * $m.props.sCount + "px"
                        );
                        break;
                    case "slide":
                        if ($m.props.animInfinity) {
                            $($m.props.sUL).css("right", -$m.props.sWidth + "px");
                        }
                        $(".s-active", $m.props.sWrapper).width(
                            $m.props.sWidth * $m.props.sCount + "px"
                        );
                        break;
                    case "slide-vertical":
                        if ($m.props.animInfinity) {
                            $($m.props.sUL).css("top", -$m.props.sHeight + "px");
                        }
                        $("> ul", $m.props.sWrapper).height(
                            $m.props.sHeight * $m.props.sCount + "px"
                        );
                        break;
                    default:
                }
                if ($m.props.autoAnim) {
                    $m.resetTimer();
                }
            };
        }
        return this.each(function (id, root) {
            var $m = new methods();
            $m.props = $.extend({}, $.fn.CarouSlide.config, userConfig);
            $m.init($(this));
            function slideLinkAction() {
                var pos = $(this).attr("rel");
                if ($m.props.animReady) {
                    $m.gotoSlide(pos, true, null);
                } else {
                    $m.props.animQueue = pos;
                }
            }
            if ($m.props.showSlideNav) {
                $("> li a", $m.props.navContainer).each(function (pos) {
                    var $events = $m.props.hoverLinks ? "mouseover click" : "click";
                    $(this).attr({ href: "javascript:;", rel: pos }).bind($events, slideLinkAction);
                });
            }
            var $allSlides = $("li.slide", $m.props.sContainer);
            for (var i = 0; i < $allSlides.length; i++) {
                var s = $(".s-id-" + i, $m.props.sContainer);
                var ref = s.attr("id");
                $("a[href=#" + ref + "]")
                    .attr({ href: "javascript:;", rel: i })
                    .bind("click", slideLinkAction);
            }
            if ($m.props.showBackNext) {
                $(".next-button", $m.props.sContainer).click(function () {
                    var nextPos =
                        $m.props.currentSlide + 1 >= $m.props.sCount
                            ? 0
                            : $m.props.currentSlide + 1;
                    if ($m.props.animReady) {
                        if ($m.props.animState == "play") {
                            $m.resetTimer();
                        }
                        $m.gotoSlide(nextPos, false, 1);
                    }
                });
                $(".back-button", $m.props.sContainer).click(function () {
                    var prevPos =
                        $m.props.currentSlide - 1 < 0
                            ? $m.props.sCount - 1
                            : $m.props.currentSlide - 1;
                    if ($m.props.animReady) {
                        if ($m.props.animState == "play") {
                            $m.resetTimer();
                        }
                        $m.gotoSlide(prevPos, false, -1);
                    }
                });
            }
            if ($m.props.autoAnim && $m.props.showPauseButton) {
                $($m.props.pauseContainer, $m.props.sContainer).click(function () {
                    if ($m.props.animState == "pause") {
                        $m.props.animState = "play";
                        $m.resetTimer(true);
                        $(this).addClass("playing").find("a").text("pause");
                    } else if ($m.props.animState == "play") {
                        $m.props.animState = "pause";
                        clearInterval($m.props.timer);
                        $(this).removeClass("playing").find("a").text("play");
                    }
                });
            }
        });
    };
})(jQuery); /*})'"*/ /*})'"*/
jQuery.fn.idle = function (time) {
    return this.each(function () {
        var i = $(this);
        i.queue(function () {
            setTimeout(function () {
                i.dequeue();
            }, time);
        });
    });
};
jQuery.fn.contactus_selectbox = function () {
    var patt = /webform-client-form-[0-9](.*)/gi;
    var select_text = "---" + Drupal.t("בחר") + "---";
    var selector = "body.dir_rtl div#webform-component-webform-subject-list";
    return this.each(function () {
        var form_id = $(this).attr("id");
        var result = patt.test(form_id);
        if (result == true) {
            $(selector + " div.jquery-selectbox a.jquery-selectbox-currentItem").html(select_text);
            $(selector + " div.jquery-selectbox a.item-0").html(select_text);
            $($("body.dir_rtl div#webform-component-webform-subject-list select option")[0]).html(
                select_text
            );
        }
    });
};
function delay(millis) {
    var date = new Date();
    var curDate = null;
    do {
        curDate = new Date();
    } while (curDate - date < millis);
}
jQuery.fn.input_box_behavior = function (options) {
    var settings = {};
    var opts = $.extend(this.settings, options);
    return this.each(function () {
        $this = $(this);
        var val = $this.val();
        $this.data("val", val);
        $this.click(function (e) {
            if ($(this).val() == $(this).data("val")) {
                $(this).val("");
                $(this).css("color", "#696969");
            }
        });
        $this.blur(function () {
            if ($(this).val() == "") {
                $(this).val($(this).data("val"));
                $(this).css("color", "#DEDEDE");
            }
        });
    });
};
function calculate_minhala_area_width() {
    var right_content_width = 0;
    var content_width = 980;
    var right_content_margin = 20;
    var left_content_width = 0;
    var left_content_margin = 20;
    var region_content = ".region.region-content-wrap";
    if ($(".region.region-right-content").outerWidth() > 0) {
        right_content_width = $(".region.region-right-content").outerWidth();
        right_content_width += right_content_margin;
    }
    if ($(".region.region-left-content").outerWidth() > 0) {
        left_content_width = $(".region.region-left-content").outerWidth();
        left_content_width += left_content_margin;
    }
    return content_width - (right_content_width + left_content_width);
}
function enclose_rows() {
    var last_row = 0;
    var num_columns = 4;
    $(
        "body.node-type-senior-administration .field-name-field-senior-admin-services .field-collection-view"
    ).each(function (index) {
        last_row = Math.floor(index / num_columns);
        $(this)
            .parent()
            .addClass("row_" + last_row);
    });
    for (var indx = 0; indx <= last_row; indx++) {
        $(
            "body.node-type-senior-administration .field-name-field-senior-admin-services .row_" +
                indx
        ).wrapAll('<div class="row" />');
    }
}
function count_string_occurrences(string, search) {
    var n = 0;
    var pos = 0;
    while (true) {
        pos = string.indexOf(search, pos);
        if (pos != -1) {
            n++;
            pos += search.length;
        } else {
            break;
        }
    }
    return n;
}
function set_sidebar_menu_not_links_effect_li() {
    if ($(".tau-sidebar-menu ul.menu li.menu-item-not-link").length) {
        if (typeof $().disableSelection == "function") {
            $(".tau-sidebar-menu ul.menu li.menu-item-not-link").disableSelection();
        }
        $(".tau-sidebar-menu ul.menu li.menu-item-not-link").click(function () {
            $(this).find(">:first-child").click();
            $(this)
                .find("a")
                .click(function (event) {
                    event.stopPropagation();
                });
            $(this)
                .find("a")
                .each(function (event) {
                    $(this)
                        .closest("li")
                        .click(function (event) {
                            event.stopPropagation();
                        });
                });
        });
    }
}
function set_sidebar_menu_not_links_effect() {
    set_sidebar_menu_not_links_effect_li();
    $(".tau-sidebar-menu li.sidebar-link>a").click(function (evt) {
        evt.stopPropagation();
    });
    $(".tau-sidebar-menu ul.menu li.menu-item-hidden").each(function (i) {
        if (!$(this).is(".first")) {
            $(this)
                .prev(".tau-sidebar-menu ul.menu li")
                .find("ul")
                .first()
                .append($("ul:first", this).html());
            if ($(this).is(".last")) {
                $(this)
                    .prev(".tau-sidebar-menu ul.menu li")
                    .addClass("last")
                    .removeClass("not-last");
            }
            $(this).remove();
        }
    });
    $(".tau-sidebar-menu ul.menu li.menu-item-not-link span").click(function () {
        $(this)
            .parents("li")
            .first()
            .find("ul")
            .first()
            .toggle("slow", function () {
                if ($(this).is(":visible"))
                    $(this).parent("li").addClass("opened").removeClass("closed");
                else $(this).parent("li").addClass("closed").removeClass("opened");
            });
        return false;
    });
} /*})'"*/
(function ($) {
    Drupal.behaviors.dropdownchecklist = {
        attach: function (context, settings) {
            if ($.isFunction($.fn.SumoSelect)) {
                $("#edit-field-master-unit1-tid", context).SumoSelect({
                    placeholder: Drupal.settings.all_schools,
                    okCancelInMulti: true,
                    isClickAwayOk: true,
                    csvDispCount: 5,
                    locale: [Drupal.settings.ok, Drupal.settings.cancel],
                });
                $("#edit-field-program-type-tid", context).SumoSelect({
                    placeholder: Drupal.settings.all_programs,
                    okCancelInMulti: true,
                    isClickAwayOk: true,
                    csvDispCount: 5,
                    locale: [Drupal.settings.ok, Drupal.settings.cancel],
                });
                $("#edit-field-event-type-tid", context).SumoSelect({
                    placeholder: Drupal.t("All"),
                    csvDispCount: 0,
                });
                $(
                    "#edit-field-subject-tid, #edit-field-lecturer-name-tid, #edit-field-magazine-tid",
                    context
                ).SumoSelect({
                    locale: [Drupal.settings.ok, Drupal.settings.cancel],
                    placeholder: Drupal.t("All"),
                    csvDispCount: 0,
                });
                $("#edit-field-occupation-tid, #edit-field-position-type-tid", context).SumoSelect({
                    placeholder: Drupal.t("- הצגת כל המשרות -"),
                    selectAll: true,
                    locale: ["OK", "Cancel", "הכל"],
                    captionFormat: Drupal.t("{0} נבחרו"),
                    captionFormatAllSelected: Drupal.t("נבחר הכל!"),
                });
                $("#edit-field-academic-training-tid", context).SumoSelect({
                    placeholder: Drupal.t("- לכל המשרות / הפרויקטים -"),
                    selectAll: true,
                    locale:
                        location.host.indexOf("sagol") > -1
                            ? ["OK", "Cancel", "הכל"]
                            : ["OK", "Cancel", "כולם"],
                    captionFormat: Drupal.t("{0} נבחרו"),
                    captionFormatAllSelected: Drupal.t("נבחר הכל!"),
                });
                $("#edit-field-suitable-value", context).SumoSelect({
                    placeholder: Drupal.t("- כולם -"),
                    selectAll: true,
                    locale: ["OK", "Cancel", "כולם"],
                    captionFormat: Drupal.t("{0} נבחרו"),
                    captionFormatAllSelected: Drupal.t("נבחר הכל!"),
                });
                $("#edit-field-position-filter-tid", context).SumoSelect({
                    placeholder: Drupal.t("- כולם -"),
                    selectAll: true,
                    locale: ["OK", "Cancel", "הכל"],
                    captionFormat: Drupal.t("{0} נבחרו"),
                    captionFormatAllSelected: Drupal.t("נבחר הכל!"),
                });
            }
        },
    };
})(jQuery); /*})'"*/
var $ = jQuery;
jQuery(document).ready(function () {
    if (
        $("#faculty_name span.black").text() == 'הפקולטה לניהול ע"ש קולר' ||
        $("#faculty_name span.black").text() == "הפקולטה למדעי החברה"
    ) {
        $(".tau_logo img").attr(
            "alt",
            $("#faculty_name").text() + " " + $(".university-name").text()
        );
        $(".tau_logo img").attr(
            "aria-label",
            $("#faculty_name").text() + " " + $(".university-name").text()
        );
    }
    jQuery(".ie7 .region.region-header ul.menu:first > li.expanded").hover(
        function () {
            jQuery(".pane-faculty-banner").css({ visibility: "hidden" });
        },
        function () {
            jQuery(".pane-faculty-banner").css({ visibility: "visible" });
        }
    );
    jQuery("div.view-display-id-supporters_block div.view-footer a").attr(
        "href",
        "/supporters-news"
    );
    jQuery("body.supporters-news div.region-right-content p a").attr("href", "/supporters-news");
    jQuery("body.supporters-news div.region-right-content p a:nth-child(3)").hide();
    if ($(".tau-messages-display").length && $.newsflash) {
        $(".tau-messages-display").newsflash({
            xscroll: Drupal.settings.messages.xscroll,
            xscrollSpeed: Drupal.settings.messages.xscrollSpeed,
            yscrollSpeed: Drupal.settings.messages.yscrollSpeed,
            pauseTime: Drupal.settings.messages.pauseTime,
            pauseOnHover: Drupal.settings.messages.pauseOnHover,
            url: Drupal.settings.messages.url,
            redirectURL: Drupal.settings.messages.redirectURL,
        });
        $(".tau-messages-display").after(
            '<div id="newsflash_button" class="banner-toggle-wrapper_news" tabindex="0" aria-label="עצור"  ><img class="banner_toogle_news banner_play" src="../sites/all/themes/tau_v2/images/play_banner.png" style="display:none" title="הפעל" alt="הפעל"/><img class="banner_toogle_news banner_pause" src="../sites/all/themes/tau_v2/images/pause.png"  title="עצור" alt="עצור"/></div>'
        );
        $("#newsflash_button").click(function () {
            bannerToggle();
        });
        if ($(".tau-message.one-message").length > 0) {
            $("#newsflash_button").css("display", "none");
            $(".tau-message").removeClass("one-message");
        }
    }
    $('form[id^="webform-client-form"]').contactus_selectbox();
    $("div.filter-search-letters a.filter-search-letter").each(function () {
        $(this).attr("title", "חיפוש לפי" + " " + $(this).text());
        $(this).attr("aria-label", $(this).attr("title"));
    });
    if (
        jQuery("body.front").html() ||
        jQuery("body.node-type-faculty-homepage").html() ||
        jQuery("body.node-type-school-homepage").html() ||
        jQuery("body.page-supporters-news").html() ||
        jQuery("body.node-type-lobi-news-supporters").html()
    ) {
        if (jQuery("#hp_jcarouslide_effect > ul > li").length > 1) {
            jQuery("#hp_jcarouslide_effect").CarouSlide({
                showSlideNav: true,
                showBackNext: false,
                showPauseButton: false,
                animInfinity: true,
                autoAnim: jcarou_autoAnim,
                slideTime: jcarou_speed,
                btnNext: "#slide-next",
                btnPrev: "#slide-prev",
                visible: 13,
                circular: true,
            });
        } else {
            jQuery("#hp_jcarouslide_effect > ul > li").css({ opacity: "1" });
        }
    }
    function add_more_links_block_display_class() {
        if (jQuery("#block-views-more-links-block").html()) {
            if (
                jQuery("#block-views-more-links-block .links_group_field").hasClass(
                    "display_mode_class_1"
                )
            ) {
                jQuery("#block-views-more-links-block").addClass("display_mode_class_1");
            } else {
                jQuery("#block-views-more-links-block").addClass("display_mode_class_0");
            }
        }
    }
    add_more_links_block_display_class();
    $('input[type="checkbox"], input[type="radio"]').each(function () {
        if ($(this).is(".error")) {
            $(this).parent(".form-item").addClass("error");
        }
        if ($(this).attr("type") == "checkbox") {
            initialize_designed_checkbox($(this));
        }
    });
    if (
        jQuery("body.page-news .tau_news_sticky").html() ||
        jQuery("body").is(".node-type-news-main")
    ) {
        prepare_taxonomy_checkboxes_list(
            true,
            "/" + Drupal.settings.path_alias,
            ".news_filteration_block"
        );
    }
    if (jQuery("body.page-news-all").html()) {
        prepare_taxonomy_checkboxes_list(true, "/news/all", ".news_filteration_block");
    }
    if (jQuery("body.page-supporters-news").html()) {
        prepare_taxonomy_checkboxes_list(true, "/supporters-news", ".news_filteration_block");
    }
    jQuery("select").each(function () {
        if (
            !$(this).is(
                '.no-selectbox, .individual, select[multiple="multiple"], select[multiple], .webform-component select, .form-item-departments select, .form-item-programs select'
            ) &&
            !$("body").is(".page-admin, .print_page_tpl")
        ) {
            jQuery(this).selectbox();
            datepickerCompatibility(this);
        }
    });
    $(".jquery-selectbox-currentItem").focus(function () {
        $(".jquery-selectbox").addClass("focus-element");
    });
    $(".jquery-selectbox-currentItem").blur(function () {
        $(".jquery-selectbox").removeClass("focus-element");
    });
    if (Drupal.settings.ajaxPageState.theme == "tau") {
        $("a.tau_register_button")
            .mouseover(function () {
                var img =
                    "../sites/all/themes/tau/images/registration/TAU_Registration_Banner_Butt_Sign_Hoover.png";
                $(this).children("img").attr("src", img);
            })
            .mouseout(function () {
                var img =
                    "../sites/all/themes/tau/images/registration/TAU_Registration_Banner_Butt_Sign_Reg.png";
                $(this).children("img").attr("src", img);
            });
    }
    $("div#lobi_academic_units input.ez-hide").click(function () {
        var tog_value = $(this).attr("value");
        if (tog_value == "schools")
            var elem = $(
                'li.au_school:not(".parent,.parent > li"), .au_main_header_links .au_school, li.au_class:not(".parent,.parent > li"), .au_main_header_links .au_class'
            );
        if (tog_value == "sp")
            var elem = $('li.au_sp:not(".parent,.parent > li"), .au_main_header_links .au_sp');
        if (typeof elem !== "undefined") {
            if ($(this).is(":checked")) {
                $(this).attr("aria-checked", true);
                elem.show();
            } else {
                $(this).attr("aria-checked", false);
                elem.hide();
            }
        }
    });
    $("div#lobi_academic_units #edit-search-input").input_box_behavior({});
    $("div#lobi_academic_units #autocomplete").on("click", function () {
        var link = $("#edit-search-input").attr("value").split("_")[1];
        var win = window.open(link, "_blank");
        win.focus();
        $("#edit-search-input").val("");
    });
    if (Drupal.settings["arg"][0] == "print") window.print();
    if ($("body.node-type-senior-administration")) {
        enclose_rows();
    }
    $(".menu-item-not-link").click(function (event) {
        event.stopPropagation();
    });
    set_sidebar_menu_not_links_effect();
    var courses_line_height_flag = true;
    $("div.course_more_info_show").click(function () {
        var table_open_height = 160;
        var table_close_height = 20;
        if ($(this).hasClass("table_open")) {
            $(this)
                .parents("div.course_table_line_group")
                .find("div.course_table_line_wrapper")
                .last()
                .height(table_close_height);
            $(this).removeClass("table_open");
            $(this).css({ "text-decoration": "underline" });
        } else {
            $(this)
                .parents("div.course_table_line_group")
                .find("div.course_table_line_wrapper")
                .last()
                .height(table_open_height);
            $(this).addClass("table_open");
            $(this).css({ "text-decoration": "none" });
        }
    });
    if ($(".tau-tabs").length) {
        var maxTabHeight = Math.max.apply(
            null,
            $(".tau-tabs ul li")
                .map(function () {
                    return $(this).height();
                })
                .get()
        );
        $(".tau-tabs ul li").height(maxTabHeight);
    }
    if ($("body").is(".node-type-studding-area")) {
        $(".sa_main_content_upper_links_content a").on("click", function (event) {
            var thisHref = $(this).attr("href");
            var theElem = $(
                '.study_area_content .tau-box-content .text-title a[href="' + thisHref + '"]:first'
            );
            if (theElem.length) {
                event.preventDefault();
                $("html, body").animate({ scrollTop: theElem.offset().top }, 500);
            }
        });
    }
    if (!window.ActiveXObject && "ActiveXObject" in window) {
        if ($("body").attr("class").length > 5) {
            $("body").addClass("ie ie11");
        }
    }
    $(".icon-search-flip").click(function () {
        $(this).prev(".form-item-search-block-form").find("input.form-text").trigger("submit");
    });
    $("div.field-items div.field-item img").each(function () {
        $(this).attr("aria-hidden", "true");
    });
    $("a.print-page")
        .prop("onclick", null)
        .click(function (e) {
            var printButton = $(this);
            var webform = $("form.webform-client-form");
            if (webform.length) {
                e.preventDefault();
                var formData = "?" + webform.serialize();
                var printHref = printButton.attr("href");
                printHref = printHref.split("?")[0];
                printHref += formData;
                printButton.attr("href", printHref);
                window.open(printHref, "_blank");
            }
        });
    $(".view-job-opportunities h3").insertAfter(".view-filters");
    $(
        ".node-type-position-eng .region-content .field-name-field-link-to-apply a, .node-type-position-eng .region-content .field-name-field-mail-to-apply a"
    ).text("הגשת מועמדות למשרה");
    var mail = $(".node-type-position-eng .region-content .field-name-field-mail-to-apply a").attr(
        "href"
    );
    var title =
        "הגשת מועמדות ל " + $(".node-type-position-eng .region-content-wrap h1").text() + " (TAU)";
    $(".node-type-position-eng .region-content .field-name-field-mail-to-apply a").attr(
        "href",
        mail + "?subject=" + title
    );
    var dots = '<span class="title-dots"><span></span><span></span><span></span></span>';
    $(".research-more .tau-title-element").before(dots);
    $(".floating_details_container .tau-title-element").before(dots);
    $(".node-senior-administration .tau-title-element").last().before(dots);
    _menu_accessbility_init();
});
function _menu_accessbility_init() {
    $(".region-bottom .menu.depth-1 .depth-1 > a").wrap("<h4></h4>");
}
function datepickerCompatibility(originalSelectbox) {
    var newSelectbox = $(originalSelectbox).parent(".jquery-custom-selectboxes-replaced");
    if (newSelectbox.length) {
        $(".ui-datepicker-calendar td").on("click", function (evt) {
            var selectedItem = $("select", newSelectbox).val();
            var selectedText = $("select [value=" + selectedItem + "]", newSelectbox).text();
            $(".jquery-selectbox-currentItem", newSelectbox).text(selectedText);
        });
    }
    if ($(originalSelectbox).hasClass("error")) {
        $(newSelectbox).addClass("error");
    }
}
function webformClientForm() {
    var webform = $("form.webform-client-form");
    var printButton = $("a.print-page");
    if (webform.length && printButton.length) {
        var formData = "?" + webform.serialize();
        var printHref = printButton.attr("href");
        printHref = printHref.split("?")[0];
        printHref += formData;
        printButton.attr("href", printHref);
    }
} /*})'"*/
(function ($) {
    $(document).ready(function () {
        $("ul.menu").each(function (index) {
            set_ul_depth_class(this);
        });
        $(".region.region-header div.content ul.menu li.depth-1.expanded .menu.depth-2")
            .once("nav-arrow")
            .after("<span class='nav-icon nav-arrow'></span>");
    });
})(jQuery); /*})'"*/
Drupal.behaviors.setAriaLabel = {
    attach: function (context, settings) {
        $("#pause").attr({ title: Drupal.t("pause"), tabindex: 0 });
        $("#play").attr({ title: Drupal.t("play"), tabindex: 0 });
        $("#pause, #play").keypress(function (event) {
            if (event.keyCode == 13) {
                this.click();
            }
        });
        $(".slick-next, .slick-prev").attr("tabindex", "0");
        [].slice.call(document.querySelectorAll("a:not([title])")).forEach(function (el) {
            if (el.innerText) el.setAttribute("title", el.innerText);
            else el.setAttribute("title", document.title.split("|")[0]);
        });
        [].slice
            .call(document.querySelectorAll('a[title][target="_blank"]'))
            .forEach(function (el) {
                el.setAttribute("title", el.title + Drupal.t(" open in new window"));
            });
        [].slice.call(document.querySelectorAll('a[title][href$=".pdf"]')).forEach(function (el) {
            el.setAttribute("title", el.title + Drupal.t(" pdf"));
        });
        [].slice
            .call(
                document.querySelectorAll("a[title]:not([aria-label]), li[title]:not([aria-label])")
            )
            .forEach(function (el) {
                el.setAttribute("aria-label", el.title);
            });
        [].slice.call(document.querySelectorAll("img:not([alt])")).forEach(function (el) {
            el.setAttribute("alt", "");
        });
        [].slice
            .call(document.querySelectorAll('a[class="social-link-link"]'))
            .forEach(function (el) {
                el.setAttribute("title", el.title + " " + "קישור");
                el.setAttribute("aria-label", el.title);
            });
        $(".slick-next").attr("aria-label", Drupal.t("Next"));
        $(".slick-prev").attr("aria-label", Drupal.t("Prev"));
        $("#dy_registration_button img").attr("alt", Drupal.t("for registration"));
        $("#dy_registration_button  a").attr("title", "הרשמה לאוניברסיטה");
        title = $("#dy_registration_button  a").attr("title");
        $("#dy_registration_button  a").attr("aria-label", title);
        title_attr = $("#dy_Registration_main_banner img").attr("title");
        $("#dy_Registration_main_banner img").attr("aria-label", title_attr);
        $(".registration-spot-left-img img").attr("title", "הרשמה לאוניברסיטה בערבית");
        $(".registration-spot-left-img img").attr("alt", "הרשמה לאוניברסיטה בערבית");
        $(".registration-spot-left-img img").attr("aria-label", "הרשמה לאוניברסיטה בערבית");
        $(".region.region-header div.content ul.menu.depth-1  > li.expanded.depth-1 > a").each(
            function () {
                var old_title = $(this).attr("title");
                $(this).attr("title", old_title + " " + "קישור הרחבה");
                $(this).attr("aria-label", $(this).attr("title"));
            }
        );
    },
}; /*})'"*/
var res_src = function () {
    this.replace_items = false;
    this.timeout = undefined;
    this.timer_is_on = 0;
    this.total = undefined;
    this.items_per_page = undefined;
    this.current = undefined;
    this.do_post_back_on_search_click = false;
    this.tau_group = undefined;
};
var university_entity_preview = function () {
    this.container = undefined;
    this.current = 0;
    this.entity_type = undefined;
    this.current_tab = undefined;
    this.total = undefined;
    this.items_per_page = undefined;
    this.tau_group = undefined;
};
var site_tau_search = function () {
    this.type = undefined;
    this.current = 0;
    this.total = 0;
    this.items_per_page = 0;
    this.container = undefined;
    this.search = "";
    this.tau_group = undefined;
};
(function ($) {
    site_tau_search.prototype.init = function (type, container, search, total, item_per_page) {
        _this = this;
        _this.type = type;
        _this.total = total;
        _this.item_per_page = item_per_page;
        _this.container = container;
        _this.search = search != "" ? search : "all";
        console.log("its init time");
        var text = Drupal.t("טען תוצאות נוספות");
        if (_this.show_more()) {
            $("." + _this.container).append(
                '<button class="tau-show-more-button">' + text + "</button>"
            );
            $(".tau-show-more-button").click(function () {
                start_loading_gif("main-search-view-place-holder");
                _this.current++;
                $.get(
                    "/ajax/search/" + _this.type + "/" + _this.search + "/" + _this.current,
                    {},
                    function (data) {
                        $('<div style="display:none;">' + data + "</div>")
                            .appendTo(".main-search-view-place-holder .pane-content")
                            .slideDown(700);
                        end_loading_gif("main-search-view-place-holder");
                        if (!_this.show_more()) {
                            $("." + _this.container + " button").remove();
                        }
                    },
                    ""
                );
            });
        }
    };
    site_tau_search.prototype.show_more = function () {
        var result = (this.current * 1 + 1) * this.item_per_page < this.total;
        return result;
    };
})(jQuery);
(function ($) {
    res_src.prototype.init = function (total, items_per_page, group) {
        $this = this;
        $this.total = total;
        $this.items_per_page = items_per_page;
        $this.current = 0;
        $this.tau_group = group;
        $this.enable_show_more();
        $("#research-search-form button").click(function (e) {
            if (!$this.do_post_back_on_search_click) {
                $this.current = 0;
                $this.replace_items = true;
                $this.start_timer();
                return false;
            } else {
                $("#research-search-form").submit();
            }
        });
        $this.stop_timer();
    };
    res_src.prototype.enable_show_more = function () {
        _this = this;
        var text = Drupal.t("טען תוצאות נוספות");
        if ((_this.current * 1 + 1) * _this.items_per_page < _this.total) {
            $(".res-src-show-more-button").html(
                '<button class="tau-show-more-button" >' + text + "</button>"
            );
            $(".tau-show-more-button").click(function () {
                _this.current++;
                _this.show_more();
            });
        } else {
            _this.disable_show_more();
        }
    };
    res_src.prototype.disable_show_more = function () {
        if ($(".tau-show-more-button").length > 0) {
            $(".tau-show-more-button").remove();
        }
    };
    res_src.prototype.show_more = function () {
        $this = this;
        start_loading_gif("res-src-content-dispaly");
        $.post(
            "/ajax/research/more/" + $this.current + "/" + $this.tau_group,
            $("#research-search-form").serialize(),
            function (data) {
                if (history.pushState) {
                    window.history.pushState(
                        "",
                        "",
                        location.origin +
                            location.pathname +
                            "?" +
                            $("#research-search-form").serialize()
                    );
                }
                if (!$this.replace_items) {
                    if (data.output) {
                        $('<div style="display:none;">' + data.output + "</div>")
                            .appendTo(".res-src-content-dispaly")
                            .slideDown(700);
                    }
                } else {
                    $(".res-src-content-dispaly").fadeOut(700, function () {
                        $(this).html(data.output).fadeIn(700);
                        var clear_text = "נקה";
                        if ($("body").hasClass("dir_ltr")) {
                            clear_text = "Clear";
                        }
                        $(this).prepend(
                            '<div class="tau-research-search-found">' +
                                data.count_phase +
                                '<span class="research-search-reset">(<a href="" class="light_blue">' +
                                clear_text +
                                "</a>)</span></div>"
                        );
                    });
                    $this.total = data.count;
                }
                $this.replace_items = false;
                $this.stop_timer();
                $this.enable_show_more();
            },
            "json"
        );
    };
    res_src.prototype.start_timer = function () {
        $this = this;
        if (!this.timer_is_on) {
            this.timer_is_on = 1;
            $this.show_more();
        }
    };
    res_src.prototype.stop_timer = function () {
        this.timer_is_on = 0;
        end_loading_gif("res-src-content-dispaly");
    };
})(jQuery);
(function ($) {
    university_entity_preview.prototype.init = function (
        container,
        display_type,
        total,
        initial_items,
        items_per_page,
        group
    ) {
        var _this = this;
        this.container = container;
        this.total = total;
        this.initial_items = initial_items;
        this.items_per_page = items_per_page;
        this.entity_type = display_type;
        this.tau_group = group;
        this.flag = false;
        $("li.tab-term").each(function () {
            var tabs_class = $(this).attr("class");
            var patt = /term-([0-9]+)|(all)/g;
            var result = patt.exec(tabs_class);
            if (!isNaN(result[1]) || result[2] == "all") {
                var marketing_type = result[1] != undefined ? result[1] : result[2];
                $(this).click(function () {
                    if (!$(this).hasClass("active")) {
                        $("li.tab-term").each(function () {
                            $(this).removeClass("active");
                        });
                        $(this).addClass("active");
                        _this.show_more(marketing_type, "new-tab");
                    }
                });
                $(this).data("marketing", marketing_type);
            }
        });
        _this.enable_show_more();
        _this.current_tab = "all";
    };
    university_entity_preview.prototype.enable_show_more = function () {
        _this = this;
        var text = Drupal.t("טען תוצאות נוספות");
        if ((_this.current * 1 + 1) * _this.items_per_page < _this.total) {
            $(".university-entity-show-more-link").html(
                '<button class="tau-show-more-button" >' + text + "</button>"
            );
            $(".university-entity-show-more-link .tau-show-more-button").click(function () {
                _this.show_more(_this.current_tab, "current-tab");
            });
        } else {
            _this.disable_show_more();
        }
    };
    university_entity_preview.prototype.disable_show_more = function () {
        if ($(".university-entity-show-more-link .tau-show-more-button").length > 0) {
            $(".university-entity-show-more-link .tau-show-more-button").remove();
        }
    };
    university_entity_preview.prototype.show_more = function (marketing_type, type) {
        _this = this;
        if (type != "new-tab") {
            if (!_this.flag) {
                _this.current = _this.initial_items / _this.items_per_page;
                _this.flag = true;
            } else {
                _this.current = _this.current * 1 + 1;
            }
        } else {
            _this.current = 0;
            _this.current_tab = marketing_type;
        }
        start_loading_gif(_this.container);
        var output_container = "." + _this.container + " .university-entity-faces-display";
        var counter_container =
            "." + _this.container + " .university-entity-count-result-display span";
        var response = $.post(
            "/ajax/university_entity/more/" + _this.current,
            {
                marketing_type: marketing_type,
                uentity_type: _this.entity_type,
                group: _this.tau_group,
                max_results: _this.items_per_page,
                nid: Drupal.settings.arg[1],
            },
            function (data) {
                if (type != "new-tab") {
                    if (data.output != "null") {
                        $('<div style="display:none;clear:both;">' + data.output + "</div>")
                            .appendTo(output_container)
                            .slideDown(200);
                        _this.enable_show_more();
                    }
                } else {
                    $("." + _this.container)
                        .fadeOut(500, function () {
                            var $output_container = $(output_container);
                            var $counter_container = $(counter_container);
                            $output_container.html(data.output);
                            $counter_container.html(data.counter_text);
                            _this.total = data.count;
                            _this.enable_show_more();
                        })
                        .fadeIn(1000);
                }
                end_loading_gif(_this.container);
            },
            "json"
        );
    };
})(jQuery); /*})'"*/
jQuery.fn.selectbox = function (options) {
    var settings = {
        className: "jquery-selectbox",
        animationSpeed: "normal",
        listboxMaxSize: 10,
        replaceInvisible: false,
        callback: undefined,
        tabindex: undefined,
        width: undefined,
        height: undefined,
    };
    var commonClass = "jquery-custom-selectboxes-replaced";
    var listOpen = false;
    var showList = function (listObj) {
        var selectbox = listObj.parents("." + settings.className + "");
        listObj.slideDown(settings.animationSpeed, function () {
            listOpen = true;
        });
        selectbox.addClass("selecthover");
        selectbox.find("a[role=listbox]").attr("aria-expanded", "true");
        jQuery(document).bind("click", onBlurList);
        return listObj;
    };
    var hideList = function (listObj) {
        var selectbox = listObj.parents("." + settings.className + "");
        selectbox.find("a[role=listbox]").attr("aria-expanded", "false");
        listObj.slideUp(settings.animationSpeed, function () {
            listOpen = false;
            jQuery(this)
                .parents("." + settings.className + "")
                .removeClass("selecthover");
        });
        jQuery(document).unbind("click", onBlurList);
        return listObj;
    };
    var onBlurList = function (e) {
        var trgt = e.target;
        var currentListElements = jQuery("." + settings.className + "-list:visible")
            .parent()
            .find("*")
            .andSelf();
        if (jQuery.inArray(trgt, currentListElements) < 0 && listOpen) {
            hideList(jQuery("." + commonClass + "-list"));
        }
        return false;
    };
    settings = jQuery.extend(settings, options || {});
    if (
        settings.tabindex == undefined ||
        typeof settings.tabindex == "NaN" ||
        typeof settings.tabindex != "number"
    ) {
        var tabindex = " ";
    } else {
        var tabindex = " tabindex= " + settings.tabindex;
    }
    return this.each(function () {
        var _this = jQuery(this);
        var href = 'href="javascript:void(0)" rel="nofollow"';
        if (
            (_this.filter(":visible").length == 0 && !settings.replaceInvisible) ||
            $(".view-academic-units").length > 0
        )
            return;
        var replacement = jQuery(
            '<div class="' +
                settings.className +
                " " +
                commonClass +
                '">' +
                '<div class="' +
                settings.className +
                '-moreButton" >' +
                "</div>" +
                '<div class="' +
                settings.className +
                "-list " +
                commonClass +
                '-list" ></div>' +
                '<a role="listbox" aria-expanded="false" ' +
                href +
                ' class="' +
                settings.className +
                '-currentItem"' +
                tabindex +
                " />" +
                "</div>"
        );
        jQuery("option", _this).each(function (k, v) {
            var v = jQuery(v);
            var listElement = jQuery(
                "<a " +
                    href +
                    ' class="' +
                    settings.className +
                    "-item value-" +
                    v.val() +
                    " item-" +
                    k +
                    tabindex +
                    '">' +
                    v.text() +
                    "</a>"
            );
            listElement
                .bind("click keyup", function (e) {
                    if ((e.type == "keyup" && e.keyCode == 13) || e.type == "click") {
                        var thisListElement = jQuery(this);
                        var thisReplacment = thisListElement.parents("." + settings.className);
                        var thisIndex = thisListElement[0].className.split(" ");
                        for (k1 in thisIndex) {
                            if (/^item-[0-9]+$/.test(thisIndex[k1])) {
                                thisIndex = parseInt(thisIndex[k1].replace("item-", ""), 10);
                                break;
                            }
                        }
                        var thisValue = thisListElement[0].className.split(" ");
                        for (k1 in thisValue) {
                            if (/^value-.+$/.test(thisValue[k1])) {
                                thisValue = thisValue[k1].replace("value-", "");
                                break;
                            }
                        }
                        thisReplacment
                            .find("." + settings.className + "-currentItem")
                            .text(thisListElement.text());
                        thisReplacment.find("select").val(thisValue).triggerHandler("change");
                        var thisSublist = thisReplacment.find("." + settings.className + "-list");
                        if (thisSublist.filter(":visible").length > 0) {
                            hideList(thisSublist);
                        } else {
                            showList(thisSublist);
                        }
                    }
                    if (e.type == "keyup") {
                        if (e.keyCode == 40) {
                            $(this).removeClass("listelementhover");
                            $(this).next("a").focus();
                        }
                        if (e.keyCode == 38) {
                            $(this).removeClass("listelementhover");
                            $(this).prev("a").focus();
                        }
                    }
                    if (e.type == "click" && typeof settings.callback != "undefined") {
                        settings.callback.call(this);
                    }
                })
                .bind("mouseenter focus", function () {
                    jQuery(this).addClass("listelementhover");
                })
                .bind("mouseleave blur", function () {
                    jQuery(this).removeClass("listelementhover");
                });
            jQuery("." + settings.className + "-list", replacement).append(listElement);
            if (v.filter(":selected").length > 0) {
                jQuery("." + settings.className + "-currentItem", replacement).text(v.text());
            }
        });
        replacement
            .find(
                "." +
                    settings.className +
                    "-moreButton ," +
                    "." +
                    settings.className +
                    "-currentItem"
            )
            .bind("click keydown", function (e) {
                if ((e.type == "keydown" && e.keyCode == 40) || e.type == "click") {
                    var thisMoreButton = jQuery(this);
                    var otherLists = jQuery("." + settings.className + "-list").not(
                        thisMoreButton.siblings("." + settings.className + "-list")
                    );
                    hideList(otherLists);
                    var thisList = thisMoreButton.siblings("." + settings.className + "-list");
                    if (thisList.filter(":visible").length > 0) {
                        hideList(thisList);
                    } else {
                        showList(thisList);
                        setTimeout(function () {
                            $(thisList).find("a:first").focus();
                        }, 500);
                    }
                }
            })
            .bind("mouseenter focus", function () {
                jQuery(this).addClass("morebuttonhover");
            })
            .bind("mouseleave blur", function () {
                jQuery(this).removeClass("morebuttonhover");
            });
        _this.hide().replaceWith(replacement).appendTo(replacement);
        var thisListBox = replacement.find("." + settings.className + "-list");
        var thisListBoxSize = thisListBox.find("." + settings.className + "-item").length;
        if (thisListBoxSize > settings.listboxMaxSize) thisListBoxSize = settings.listboxMaxSize;
        if (thisListBoxSize == 0) thisListBoxSize = 1;
        var thisListBoxWidth = settings.width;
        var replacement_width = Math.round(_this.width() + 5);
        if (thisListBoxWidth == undefined) {
            thisListBoxWidth = Math.round(_this.width() + 5);
        }
        if (jQuery.browser.safari) {
            thisListBoxWidth = thisListBoxWidth * 0.94;
            replacement_width = replacement_width * 0.94;
        }
        replacement.css("width", thisListBoxWidth + "px");
        var thisListBoxHeight = settings.height;
        if (thisListBoxHeight == undefined) {
            thisListBoxHeight = "auto";
        }
        thisListBox.css({
            width: Math.round(replacement_width * 1 + 4) + "px",
            height: thisListBoxHeight,
        });
    });
};
jQuery.fn.unselectbox = function () {
    var commonClass = "jquery-custom-selectboxes-replaced";
    return this.each(function () {
        var selectToRemove = jQuery(this).filter("." + commonClass);
        selectToRemove.replaceWith(selectToRemove.find("select").show());
    });
}; /*})'"*/
var Drupal = Drupal || {};
(function ($, Drupal) {
    if (Drupal.jsAC !== undefined && Drupal.jsAC.prototype.populatePopup !== undefined) {
        Drupal.jsAC.prototype.populatePopup = function () {
            var $input = $(this.input);
            var offset = $input.offset();
            var offsetParent = $input.offsetParent().offset();
            if (this.popup) {
                $(this.popup).remove();
            }
            this.selected = false;
            this.popup = $('<div id="autocomplete"></div>')[0];
            this.popup.owner = this;
            $(this.popup).css({
                top: parseInt(offset.top - offsetParent.top + this.input.offsetHeight, 10) + "px",
                left: parseInt(offset.left - offsetParent.left, 10) + "px",
                width: $input.innerWidth() + "px",
                display: "none",
            });
            $input.before(this.popup);
            this.db.owner = this;
            this.db.search(this.input.value);
        };
    }
})(jQuery, Drupal); /*})'"*/
