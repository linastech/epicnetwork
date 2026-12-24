(function ( $ ) {
	var default_settings = {
		request_url: 	"w",
		data: 			{},
		default_value: 	"",
		multiple:		false,
		items:			null,
		found:			function(){},
		selected:		function(name){}
	};

	function get_data(keyword, settings, container){
    	settings.data.keyword = keyword;

		$.ajax({
			type:		"POST",
			url: 		settings.request_url,
			data:		settings.data,
			dataType:	 "html",
			success: 	function(response, status, xml){
				if(response == "")
					container.hide();

				container.html(response).show();
				settings.found();
			},
			error:		function(xml, status, error){
				container.hide();
			}
		});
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

	var methods = {
		init: function(element, options){

			var settings	= $.extend(true, {}, default_settings, options);
			var $element	= $(element);
			var $this		= this;
			$.data(element, "settings", settings);
			
			var $content = $('<div class="swa_content"></div>');

			var $input = $('<input type="text" class="swa_input" value="'+settings.default_value+'" />');

			$input.DefaultValue();

			var $search_button = $('<button class="swa_submit"></button>');

			var $results = $('<ul class="swa_results_container"></ul>').css({
				top: 		$element.height()
			});


			$input.bind("keyup", function(e){
				var value = this.value;

				switch(e.keyCode){
					case 13:
						if(selected.length == 0)
							return;

						settings.selected(selected.text())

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
						if(value.length == 0){
							$results.hide();
							return;
						}

						if(settings.multiple){
							value = value.split(", ");

							if(value.length == 1)
								value = value[0];
							else
								value = value[value.length - 1];
						}

							get_data(value, settings, $results);
					break;
				}
			});

			//handle hover effect
			$(document).on("mouseover", ".swa_li", function(){
				$(".swa_li.active").removeClass("active");
			});

			//select item
			$(element).on("click", ".swa_li", function(){
				value = $(this).attr("data-value");
				$this.update(settings, value, $input);
			});

			$(document).on("click", function(e){
		        if(! $(".swa_results_container").closest(".swa_content").length ) 
		        	$(".swa_results_container").hide();
		    });	

			$element
				.append(
					$content
						.append($input)
						.append($search_button)
				)
				.append($results);
				
		},

		options: function(option){
			options = $.data(this, "settings");
			return options[option];
		},

		update:	function(settings, value, input){
			list = "";

			if(settings.multiple){
				if(settings.items == null){
					settings.items = new Array(value);
				}else{
					settings.items.push(value);
				}

				$.each(settings.items, function(){
					list = list + this + ", ";
				});

				input.val(list).trigger("focus");

			}else{
				settings.items = value;

				input.val(value);
			}

			settings.selected(value);
		}

	}

	$.fn.ajax_search = function(method, options){
		for (var i = 0; i <= this.length; i++) {
			element = this[i];

			if(methods[method])
				return methods[method].apply(element, [options]);
			else if(typeof method === 'object' || !method)
				return methods.init(element, method);
			else
				$.error('Method ' + method + ' does not exist on jQuery.ajax_search');
		};
    }
})( jQuery);
