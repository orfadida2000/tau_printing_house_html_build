(function($){var KEY_ENTER=13;var KEY_SPACE=32;var KEY_UP=38;var KEY_RIGHT=39;var KEY_DOWN=40;var KEY_LEFT=37;$.fn.keyNavigatorTree=function(o){o=$.extend({activeClass:'active'},o||{});var _elements=[];var self=this;var dataKey='data-keynav-index';function _init(){_elements=$(self);if(_elements.length==0){return this;}
_setTabIndex(_elements,o.activeClass);_indexElements();_bindEvents();}
function _moveToNext(event){event.preventDefault();var $el=$(event.target);var currentIndexValue=parseInt($el.attr(dataKey));$el.attr('tabindex','-1').removeClass(o.activeClass);var nextElement=_getNextVisibleElement(currentIndexValue);$(nextElement).attr('tabindex','0').addClass(o.activeClass).trigger('focus');}
function _moveToPrev(event){event.preventDefault();var $el=$(event.target);var currentIndexValue=parseInt($el.attr(dataKey));$el.attr('tabindex','-1').removeClass(o.activeClass);var nextElement=_getPreviousVisibleElement(currentIndexValue);$(nextElement).attr('tabindex','0').addClass(o.activeClass).trigger('focus');}
function _enterInside(event){var $e=$(event)[0];var $target=$($e.currentTarget);var $child=$($e.target.firstElementChild);if($child.length){$child.trigger('click');}
else{$target.trigger('click');}
if(typeof $target.attr('aria-expanded')!=='undefined'){var expendedStatus=_getBooleanValueFromString($target,'aria-expanded');$target.attr('aria-expanded',!expendedStatus);}}
function _getBooleanValueFromString(target,attribute){var value=target.attr(attribute);if(value==='true'){return true;}
if(value==='false'){return false;}}
function _getPreviousVisibleElement(currentIndexValue){if(currentIndexValue<0){return;}
currentIndexValue--;var nextEl=_elements[currentIndexValue];if(!_isElementVisible(nextEl)){nextEl=_getPreviousVisibleElement(currentIndexValue);}
return nextEl;}
function _getNextVisibleElement(currentIndexValue){if(currentIndexValue<0||_elements.length<currentIndexValue){return;}
currentIndexValue++;var nextEl=_elements[currentIndexValue];if(!_isElementVisible(nextEl)){nextEl=_getNextVisibleElement(currentIndexValue);}
return nextEl;}
function _indexElements(){var index=0;_elements.attr(dataKey,function(){return index++});}
function _bindEvents(){_elements.on('keydown',function(event){var keyCode=(event.which)?event.which:event.keyCode;switch(keyCode){case KEY_UP:_moveToPrev(event);break;case KEY_DOWN:_moveToNext(event);break;case KEY_LEFT:_moveToNext(event);break;case KEY_RIGHT:_moveToPrev(event);break;case KEY_ENTER:_enterInside(event);break;case KEY_SPACE:event.preventDefault();_enterInside(event);break;}});}
_init();return this;}
$.fn.keyNavigatorTable=function(o){o=$.extend({activeClass:'active-cell',srCell:'.sr-cell',trigger:''},o||{});var self=this;var $table=null;function _init(){$table=$(self);if($table.length==0){return this;}
_indexElements();_setTabIndex($table.find('td'),o.activeClass);_bindEvents();}
function _indexElements(){$table.find('thead, tbody, tr, th, td, '+o.srCell).attr({'id':function(){return _getElementId(this,this.tagName.toLowerCase());}});$table.attr({'role':'table','aria-readonly':'true','id':function(){return _getElementId(this,'table');},'aria-owns':function(){return _getOwns(this,'thead, tbody');}});$table.find('thead, tbody').attr({'role':'rowgroup','aria-owns':function(){return _getOwns(this,'tr');}});$table.find('tr').attr({'role':'row','aria-owns':function(){return _getOwns(this,'th, td');}});$table.find('td').attr({'role':'gridcell','aria-labelledby':function(){var $th=$table.find('th').eq($(this).index());if($th.length){return $th.attr('id');}},'aria-describedby':function(){var $el=$(this).find(o.srCell);if($el.length){return $el.attr('id');}}});}
function _bindEvents(){$table.find('td').on('keydown',function(event){var keyCode=(event.which)?event.which:event.keyCode;switch(keyCode){case KEY_UP:_moveUp(event);break;case KEY_DOWN:_moveDown(event);break;case KEY_LEFT:_moveLeft(event);break;case KEY_RIGHT:_moveRight(event);break;case KEY_ENTER:case KEY_SPACE:event.preventDefault();_enterInside(event);break;}});}
function _moveUp(event){var $td=$(event.currentTarget);var $tr=$td.closest('tr').prev();var index=$td.index();while($tr.length>0&&!_isElementVisible($tr)){$tr=$tr.prev();}
if($tr.length>0){$td.attr('tabindex','-1').removeClass(o.activeClass);$tr.find('td').eq(index).attr('tabindex','0').addClass(o.activeClass).trigger('focus');}}
function _moveDown(event){var $td=$(event.currentTarget);var $tr=$td.closest('tr').next();var index=$td.index();while($tr.length>0&&!_isElementVisible($tr)){$tr=$tr.next();}
if($tr.length>0){$td.attr('tabindex','-1').removeClass(o.activeClass);$tr.find('td').eq(index).attr('tabindex','0').addClass(o.activeClass).trigger('focus');}}
function _moveLeft(event){var $td=$(event.currentTarget);var $next=$td.next();while($next.length>0&&!_isElementVisible($next)){$next=$next.next();}
if($td.length>0){$td.attr('tabindex','-1').removeClass(o.activeClass);$next.attr('tabindex','0').addClass(o.activeClass).trigger('focus');}}
function _moveRight(event){var $td=$(event.currentTarget);var $prev=$td.prev();while($prev.length>0&&!_isElementVisible($prev)){$prev=$prev.prev();}
if($td.length>0){$td.attr('tabindex','-1').removeClass(o.activeClass);$prev.attr('tabindex','0').addClass(o.activeClass).trigger('focus');}}
function _enterInside(event){var $el=$(event.currentTarget);var $triggerEl=o.trigger?$el.find(o.trigger):$el;if($triggerEl.length){$triggerEl.trigger('click');}}
_init();return this;}
$.fn.keyNavigatorTabs=function(o){o=$.extend({activeClass:'active',activeElement:'',item:'.tab',itemPanel:'.panel'},o||{});var self=this;var $tabs=null;var $items=null;var $panel=null;function _init(){$tabs=$(self);$items=$tabs.find(o.item);$panel=$(o.itemPanel);if($tabs.length==0){return this;}
_indexElements();_setTabIndex($items,o.activeClass);_bindEvents();}
function _indexElements(){$items.attr({'role':'tab','id':function(){return _getElementId(this,'id');},'aria-controls':function(){return _generateId('ariacontrols');},'aria-expanded':'false','aria-selected':'false'});var $activeElement=o.activeElement?$(o.activeElement):$items.first();$activeElement.addClass(o.activeClass).attr({'aria-expanded':'true','aria-selected':'true'});$panel.attr({'id':$activeElement.attr('aria-controls'),'role':'tabpanel','tabindex':'0','aria-labelledby':$activeElement.attr('id')});$tabs.attr({'role':'tablist','aria-owns':function(){return _getOwns(this,o.item);}});}
function _bindEvents(){$items.on('keydown',function(event){var keyCode=(event.which)?event.which:event.keyCode;switch(keyCode){case KEY_UP:_moveToPrev(event);break;case KEY_DOWN:_moveToNext(event);break;case KEY_LEFT:_moveToNext(event);break;case KEY_RIGHT:_moveToPrev(event);break;case KEY_ENTER:case KEY_SPACE:event.preventDefault();_enterInside(event);_callClickEvent(event);break;}}).on('click',function(event){_enterInside(event);});}
function _moveToPrev(event){event.preventDefault();var $tab=$(event.currentTarget);var $prev=$tab.prev();while($prev.length>0&&!_isElementVisible($prev)){$prev=$prev.prev();}
if($prev.length>0){$tab.attr({'tabindex':'-1','aria-selected':'false'}).removeClass(o.activeClass);$prev.attr({'tabindex':'0','aria-selected':'true'}).addClass(o.activeClass).trigger('focus');}}
function _moveToNext(event){event.preventDefault();var $tab=$(event.currentTarget);var $next=$tab.next();while($next.length>0&&!_isElementVisible($next)){$next=$next.next();}
if($next.length>0){$tab.attr({'tabindex':'-1','aria-selected':'false'}).removeClass(o.activeClass);$next.attr({'tabindex':'0','aria-selected':'true'}).addClass(o.activeClass).trigger('focus');}}
function _callClickEvent(event){var $tab=$(event.currentTarget);var $triggerEl=o.trigger?$tab.find(o.trigger):$tab;if($triggerEl.length){$triggerEl.trigger('click');}}
function _enterInside(event){var $tab=$(event.currentTarget);$items.attr({'aria-expanded':'false','tabindex':'-1'}).removeClass(o.activeClass);$panel.attr({'id':$tab.attr('aria-controls'),'aria-labelledby':$tab.attr('id')});$tab.attr({'aria-expanded':'true','tabindex':'0'}).addClass(o.activeClass);}
_init();return this;}
function _isElementVisible(element){return $(element).is(':visible');}
function _setTabIndex($elements,activeClass){var self=null;$elements.attr('tabindex',function(){self=$(this);if(self.hasClass(activeClass)){self.attr('tabindex','0');}
else{self.attr('tabindex','-1');}});}
function _generateId(prefix){prefix=prefix?prefix:'';return prefix+Math.floor((1+Math.random())*0x10000).toString(16).substring(1);}
function _getElementId(element,prefix){if(element.id){return element.id;}
return _generateId(prefix);}
function _getOwns(owner,child){return $(owner).find(child).map(function(){return this.id;}).get().join(' ');}})(jQuery);;;/*})'"*/
