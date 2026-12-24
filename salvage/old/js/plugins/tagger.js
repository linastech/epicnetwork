(function ( $ ) {
    var default_settings = {
    	request_url: 	"",
    	data: 			{},
    	default_value: 	"",
    	tags: 			[]
    };

    var global_disabled = false;

    function search_tags(keyword, settings, container){
    	settings.data.keyword = keyword;

		$.ajax({
			type:		"POST",
			url: 		settings.request_url,
			data:		settings.data,
			dataType: 	"json",
			success: 	function(response, status, xml){
				if(response != false)
					update_list(response, settings, container);
			},
			error:		function(xml, status, error){
			}
		});
	}

    function update_list(data, settings, container){
    	var list = $('<ul class="swt_menu_ul"></ul>');

    	$.each(data, function(key, value){
    		list.append('<li class="swt_menu_li" data-value="'+key+'">'+value+'</li>');
    	});

    	container.html(list).show();
    }

    function move_list(direction, list){
    	list = list.find("li");

    	if(list.length == 0)
    		return;

    	//select first item when nothing is selected
    	if(direction == "down" && list.siblings(".active").length == 0)
    		list.first().addClass("active");

    	//go down until last item
    	else if(direction == "down" && list.siblings(".active").next().is("li"))
    		list.siblings(".active").removeClass("active").next().addClass("active");

    	//go up until last item
    	else if(direction == "up" && list.siblings(".active").prev().is("li") )
    		list.siblings(".active").removeClass("active").prev().addClass("active");
    }

    function add_tag(tagid, tagname, container, settings){

		tagid = settings.tags.push(tagid) - 1;

    	$('<div class="swt_tag_container displayInline"></div>')
			.append(tagname)
			.append('<button id="'+tagid+'" class="swt_tag_close"></button>')
			.appendTo(container);

		//give it some time to appear so we could get properties
		setTimeout(function(){
			update_tags(container);	
		}, 1)
    }

    function update_tags(tags_container){
    	var tags_container  = tags_container;
    	var input 			= tags_container.siblings(".swt_input");
    	var tags_margin 	= Math.abs(tags_container.pixels("marginLeft"));
    	var total_width 	= 0;
    	var margin 			= null;

    	//get total tags width ignoring parent width (includes margine-left)
    	$.each($(".swt_tag_container", tags_container), function(key, value){
    		total_width += ( $(value).outerWidth() + $(value).pixels("marginLeft") );
    	});


    	if(
    		//if tags with is bigger or smaller then container width
    		( total_width - tags_margin  > tags_container.parent().width() - 20 || total_width - tags_margin < 50) 
    		&&//and we have at least one tag
    		$(".swt_tag_container", tags_container).length > 0
    		&&
    		total_width > tags_container.parent().width()
    	){
    		margin = total_width - (tags_container.parent().outerWidth() / 2);
    	}

    	if(total_width < tags_container.parent().width())
    		margin = 0;

    	if(margin != null){
			global_disabled = true;

			tags_container.animate({
				marginLeft: "-" + margin + "px"
			}, 500,function(){
				global_disabled = false;

				if($(".swt_tag_container", tags_container).length == 0 )
					input.css("padding-left", "");
				else
					input.css("padding-left", (total_width - Math.abs(tags_container.pixels("marginLeft")) ) + 5);
			});
		}
   		
		if($(".swt_tag_container", tags_container).length == 0 )
			input.css("padding-left", "");
		else
   			input.css("padding-left", (total_width - tags_margin) + 5);

    }

	var methods = {
		init: function(element, options){
			
			var settings = $.extend(true, {}, default_settings, options);
			$.data(element, "settings", settings);

			var $element = $(element);

			$element.addClass("swt_container");

			$content = $('<div class="swt_content"></div>');

			$input = $('<input class="swt_input" type="text" value="'+settings.default_value+'" />');

			$tags_container = $('<div class="swt_tags_container displayInline"></div>');

			//search results container
			$results = $('<div class="swt_menu_container" ></div>').css("top", $element.height() - 1);

			//capture key up on input
			$input.bind("keyup", function(e){
				if(global_disabled)
					return false;

				var value = this.value;

				switch(e.keyCode){
					//delete tag
					case 8:
						if(value.length == 0){
							//remove tag from array
							settings.tags.splice(
									parseInt($(".swt_tag_container", $tags_container).last().find(".swt_tag_close").attr("id")), 1
							);

							$(".swt_tag_container", $tags_container).last().remove();

							update_tags($tags_container);
						}
					break;

					case 13:
						selected = $results.find(".active").first();

						if(selected.length == 0)
							return;

						add_tag(selected.attr("data-value"), selected.text(), $tags_container, settings);
						$input.val("");

						$results.hide();
					break;

					//hande esc key
					case 27:
						$results.hide();
					break;

					//move down
					case 40:
						move_list("down", $results);
					break;

					//move up
					case 38:
						move_list("up", $results);
					break;

					default:
						search_tags(value, settings, $results);
					break;
				}
			});

			$(document).on("click", function(e){
		        if(! $(".swt_menu_container").closest(".swt_content").length ) 
		        	$(".swt_menu_container").hide();
		    });

			//handle hover effect
			$(document).on("mouseover", ".swt_menu_li", function(){
				$(".swt_menu_li.active").removeClass("active");
			});

			//mouse select tag
			$(document).on("click", ".swt_menu_li", function(){
				add_tag($(this).attr("data-value"), $(this).text(), $tags_container, settings);

				$results.hide();
				$input.val("");
				$input.focus();
			});

			//remove tag
			$(document).on("click", ".swt_tag_close", function(){
				//remove tag from array
				settings.tags.splice(parseInt($(this).attr("id")), 1);

				$(this).parent().remove();
				
				update_tags($tags_container);
				
				$element.focus();
			});

			$(".swt_input").DefaultValue();

			$content
				.append($tags_container)
				.append($input);

			$element
				.append($content)
				.append($results);
		},

		options: function(option){
			options = $.data(this, "settings");
			return options[option];
		}
	}

	$.fn.auto_tags = function(method, options){

		for (var i = 0; i <= this.length; i++) {
			element = this[i];

			if(methods[method])
				return methods[method].apply(element, [options]);
			else if(typeof method === 'object' || !method)
				return methods.init(element, method);
			else
				$.error('Method ' + method + ' does not exist on jQuery.auto_tags');
		};
    }
})( jQuery);