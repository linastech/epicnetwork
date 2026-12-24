var global = {
	content_container: false,
	main: {
		server_time: 	Date.now(),
		login_timer: 	false,
		loggedIn:		false,
		page_loaded:	false,
		content_width: 	false,
		username: 		false,
	},
	page_objects: {}, //each page script is stored here

	script_name: null
};

var current_script;
var current_css;
var loaded_scripts	= new Array();
var loaded_css 		= new Array();

var headerPlayer	= new player;
var loader 			= new loader;
var comments;

//start to execute script once document is ready
$(document).ready(function(){

	comments = new comments();
	
	//capture click event on <a> element
	$(document).on("click", "a", function(){
		var url = $(this).attr("href");

		//do nothing
		if(url == "" || url == "#" || url[0] == "#") 
			return false;
		
		//let a full load
		if(url == "logout")
			return true;
		
		//load html
		load_content_by_url(url, true);
		
		return false;
	});

	//select content container
	//almost all of events will be binded to this element!
	global.content_container = $(".content_wrapper");

	//start header player
	headerPlayer.init();

	//toggle user menu
	$(".header_arrow_container").click(function(){
		$(".header_profile_open_container").toggle();
	});

	//update times and other data
	//TODO these functions should me merged
	setInterval(function(){
		return;
		$.ajax({
			type:		"POST",
			cache: 		false,
			url: 		"actions/get_data",
			dataType:	"json",
			data:		{action: "get_data"},
			success: 	function(data, status, xml){
				//set server time
				global.main.server_time = data.server_time;

				//update time stamps
				update_times();
				
				//set some basic user data
				if(global.main.loggedIn)
					global.main.user = data.user_data;
				
			},
			error:		function(xml, status, error){
				if(xml.status == 404)
					console.log("Data request from server failed!");
					console.log(xml.status);
			}
		});
	}, 6000);

	//get notifications
	setInterval(function(){
		return;
		$.ajax({
			type:		"POST",
			cache: 		false,
			url: 		"actions/get_inbox",
			data:		{action: "get_inbox"},
			dataType:	"json",
			success: 	function(data, status, xml){
				
				if(data.html == "")
					html = '<li class="header_inbox_empty">No new notifications</li>';
				else
					html = data.html;
				
				if($(html).filter("li").first().attr("id") != $(".header_inbox_popup li").first().attr("id"))
					$(".header_inbox_popup").html(html + '<li class="header_inbox_show_more">Show More</li>');

				//we got new messages
				if(data.messages > 0)
					$(".header_inbox_count").text(data.messages).fadeIn();
			}
		});	
	}, 4000)

	//show inbox popup list
	$(".header_inbox_container").on("click", function(){
		$(".header_inbox_popup").toggle();

		if( parseInt($(".header_inbox_count").text()) > 0 ){

			//get ids
			var ids = new Array();
			$.each($(".header_inbox_popup li"), function(key, value){
				ids.push($(value).attr("id"));
			});

			//send ajax request
			$.post("actions/get_inbox", {action: "update_inbox", post_ids: ids}, function(){});

			$(".header_inbox_count").hide().text("");
		}
	});

	close_helper(".header_profile_open_container, .header_inbox_popup", ".header_inbox_container, .header_arrow_container")

	//input default values
	$(".header_search_container_input").DefaultValue();
	$(".header_say_something").DefaultValue();
	$(".header_cleft_chat_reply").DefaultValue();

	//follow/unfollow user
	$("body").on("click", ".follow, .unfollow", function(){
		if($(this).hasClass("follow")){
			action = "follow";
			$(this).removeClass("follow").addClass("unfollow");
		}else{
			action = "unfollow";
			$(this).removeClass("unfollow").addClass("follow");
		}

		$.post("actions/add_friend", {action: action, user_id: $(this).attr("id") },
			function(response){
				if(response == "OK")
					console.log('followed');
			}
		);
	});

	$(window).resize(function() {
		helper_resize_content();

		width = document.width * 100 / global.windowWidth;

		//each page usually contains resize method
		global.page_objects[script_name].resize(100 - width);

		global.windowWidth = document.width;
	});

	helper_resize_content();

});

function update_times(){
	$.each($(".livetimestamp"), function(){
		//time was provided by server so do nothing this time
		if($(this).hasClass("first_load")){
			$(this).removeClass("first_load");
			return;
		}
		
		current = global.main.server_time;
		//get past time
		past = Date.parse($(this).attr("datetime"));
		//get current time
		current = Date.parse(current);
		
		//get difference
		difference = new TimeSpan(current - past);
		ago = Date.today().add(-difference.days).days();
		
		if(difference.days > 0){
			if(difference.days == 1)
				time = "Yesterday";
			else if(difference.days < 7)
				time = ago.getDayName();
			//this doesn't include leap year, but it doesn't really matter
			else if(difference.days < 365)
				time = ago.getMonthName() + " " + ago.toString("dd");
			//month name, day of the month, year
			else
				time =  ago.getMonthName() + " " + ago.toString("dd") + " " + ago.toString('yyyy'); 
			
		}else if(difference.hours > 0){
			time = difference.hours + " hours ago";
		}else if(difference.minutes > 0){
			time = difference.minutes + " mins ago";
		}else if(difference.seconds > 0){
			time = difference.seconds + " secs ago";
		//fallback, just write full date
		}else{
			time =  ago.getMonthName() + " " + ago.toString("dd") + " " + ago.toString('yyyy'); 
		}
		
		$(this).text(time);
	});
}

//load content via ajax
function load_content_by_url(page_url, detach){
	
	$.ajax({
		type:		"POST",
		cache: 		false,
		url: 		page_url,
		data:		{action: "requesting_page"},
		dataType:	"html",
		success: 	function(data, status, xml){
			//add new html
			global.content_container
				.helper_empty() //remove content and detach events
				.html(data);
			
			$(window).scrollTop(0);
			
			//if pushState is supported add new url
			if(typeof history.pushState === "function")
				history.pushState(null, null, page_url);

			update_times();
		},
		
		//something went wrong
		error:		function(xml, status, error){
			//404 not found
			if(xml.status == 404)
				global.content_container.load("pages/error/404");
			else
				global.content_container.load("pages/error/");
		}
	});
}

//------------------------------------Helper functions---------------------------------------//

/*
* Remove element with it's content
* It is design as jquery plugin so we could run chain actions
* It will detach all events from removed object
*/
jQuery.fn.helper_empty = function(object){
	var detach_from = object == undefined ? global.content_container : object;
	
	return this.each(function(){
		//detach events that are binded with `on`
		$(detach_from).off("click");
		
		$(this).empty();
	});
}

/**
* URL helper Changes url without reloading the page
* var string action
* var string url
*/
function url_helper(action, url){
	switch(action){
		case 'change_url_without_reloading':
			if(typeof history.pushState === "function")
				history.pushState(null, null, url);
		break;
		
		case 'get_url_page':
			parts = window.location.pathname.split("/");
			
			if(parts[0] == "") parts = parts.splice(1);
			
			//TODO this needs to be removed once uploaded to host
			if(parts[0] == "remote") parts = parts.splice(1);
			
			return parts[0];
		break;
		
		case 'get_url_action':
			parts = window.location.pathname.split("/");
			
			if(parts[0] == "") parts = parts.splice(1);
			
			//TODO this needs to be removed once uploaded to host
			if(parts[0] == "remote") parts = parts.splice(1);
			
			return parts[1];
		break;

		case 'get_url_parts':
			parts = window.location.pathname.split("/");
			
			if(parts[0] == "") parts = parts.splice(1);
			
			//TODO this needs to be removed once uploaded to host
			if(parts[0] == "remote") parts = parts.splice(1);
			
			return parts;
		break;
	}
}

/**
* Close object once clicked outside 
* Will avoid any specified object that were specified in var avoid
* @target string string of id's or classes to close
* @avoid string of id's or classes
* @return void
*
*/
function close_helper(target, avoid, remove_class){
    $(document).on("click", function(event){
        if(! $(event.target).closest(avoid).length ){
        	$(target).hide();

        	$(remove_class).removeClass("active");
        }
    });
}

/*
* Center any image verticaly
* It will wait until image is fully loaded so there is no need to worry about it being loaded
*/
function helper_align_vertically(element){

	$(element).css({
		width: 	"100%",
		height: "auto",
		left: 	"0px",
		top: 	"0px"
	});

	$.each($(element), function(){
		
		var $this = $(this);
		var $parent = $(this).parent();

		//if image is not loaded wait 100ms and try again
		//TODO find a way to attach load event to each image
		if (!this.complete && typeof this.naturalWidth != "undefined" && this.naturalWidth == 0){
			setTimeout(function(){
				helper_align_vertically($this);
				return false;
			}, 100);
		}

		if($parent.height() > $this.height()){
			$this.css({
				width: 	"auto",
				height: "100%",
				top: 	"0px"
			});
			
			$this.css("left", "-" + (($this.width() - $parent.width()) / 2) + "px");
		}else{
			$(this).css({
				top: 		-($this.height() / 2) + ($parent.height() / 2)
			});
		}
	});
}

/**
* Resize content once the browser windows has changed 
* 
*/
function helper_resize_content(){
	var windowWidth 		= $(window).width();
	var windowHeight 		= $(window).height();
	var $menu 				= $(".left_columnwrapper");
	var $content 			= $(".content_container");
	var $contentWrapper 	= $(".content_wrapper");
	var $contentContainer   = $(".content_container");

	if(windowWidth < 1360){
		$menu.css("width", "13.3%");
		$content.css("width", "86.7%");
		$contentWrapper.css("border-right", "0px")
	}else{
		$menu.css("width", "17.5%");
		$content.css("width", "65%");
		$contentWrapper.css("border-right", "");
	}

	$contentWrapper.css("min-height", windowHeight - $(".header_user").height() - 110);

	/* -------------------- Player -------------------- */
	$(".h_player_actions_container, .player_elements_wrapper").css({
		width: 		$(".content_wrapper").width(),
		marginLeft:  $(".content_wrapper").offset().left
	});

	$(".h_playera_leftcolumn").css({
		width: $(".content_wrapper").width() - ( $(".h_playera_rightcolumn").actual("width")  + $(".h_playera_leftcolumn").pixels("paddingLeft") + 1)
	});
}

/*
* Loader object
* 
* Helps to load CSS, Javascript
*/
function loader(){
	var _this = this;

	this.load = function(path, type){
		switch(type){
			case 'javascript':
				_this.load_javascript(path);
			break;

			case 'css':
				_this.load_css(path);
			break;
		}
	}

	this.load_javascript = function(path){

		//script file is already included, execute init function
		if(loaded_scripts[path] != undefined){
			_this.execute();
			return;
		}

		$.ajax({
			url:		path,
			dataType: 	"script",
			async:		false,
			success:	function(){
				_this.execute();

				loaded_scripts.push(path);
			},
			error:		function(xml){
			}
		});

	}

	this.load_css = function(path){

		//css file is already included, return
		if(loaded_css[path] != undefined)
			return;

		var css;
		css         = document.createElement('link');
		css.rel     = 'stylesheet';
		css.type    = 'text/css';
		css.media   = "all";
		css.href    = path;
		document.getElementsByTagName("head")[0].appendChild(css);


		loaded_css.push(path);
	}

	this.execute = function(){
		//before executing new script clean up old class
		if(global.script_name != null && "garbage_monkey" in global.page_objects[global.script_name]){
			global.page_objects[global.script_name].garbage_monkey();
		}

		//check if css is applied
		if($(".dummy_"+current_css).length == 0)
			$("body").append('<div class="dummy_'+current_css+'"></div>');

		if($(".dummy_"+current_css).css("display") == "none" && global.content_container){
			script_name = "Page_" + current_script.replace(/\-/g, '_');
				
			//make new object
			if(global.page_objects[script_name] == undefined)
				global.page_objects[script_name] = new window[script_name];
			
			global.page_objects[script_name].init();

			global.page_objects[script_name].resize(0);

			global.script_name = script_name
		}else{
			setTimeout(function(){
				_this.execute();
			}, 100);
		}

	}
}