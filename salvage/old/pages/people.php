<div id="people_header">
	<div class="people_header_shape shape1">
		<a href="<?php echo $header[0]['page_link']; ?>">
			<img src="<?php echo $header[0]['profile_picture']; ?>" title="<?php echo $header[0]['username']; ?>" />
		</a>
	</div>
	<div class="people_header_shape shape2">
		<a href="<?php echo $header[1]['page_link']; ?>">
			<img src="<?php echo $header[1]['profile_picture']; ?>" title="<?php echo $header[1]['username']; ?>" />
		</a>
	</div>
	<div class="people_header_shape shape3">
		<a href="<?php echo $header[2]['page_link']; ?>">
			<img src="<?php echo $header[2]['profile_picture']; ?>" title="<?php echo $header[2]['username']; ?>" />
		</a>
	</div>
	<div class="people_header_block1">
		<div class="people_header_shape shape4">
			<a href="<?php echo $header[3]['page_link']; ?>">
				<img src="<?php echo $header[3]['profile_picture']; ?>" title="<?php echo $header[3]['username']; ?>" />
			</a>
		</div>
		<div class="people_header_shape shape5">
			<a href="<?php echo $header[4]['page_link']; ?>">
				<img src="<?php echo $header[4]['profile_picture']; ?>" title="<?php echo $header[4]['username']; ?>" />
			</a>
		</div>
	</div>
	<div class="people_header_shape shape6">
		<a href="<?php echo $header[5]['page_link']; ?>">
			<img src="<?php echo $header[5]['profile_picture']; ?>" title="<?php echo $header[5]['username']; ?>" />
		</a>
	</div>
	<div class="people_header_block2">
		<div class="people_header_shape shape7">
			<a href="<?php echo $header[6]['page_link']; ?>">
				<img src="<?php echo $header[6]['profile_picture']; ?>" title="<?php echo $header[6]['username']; ?>" />
			</a>
		</div>
		<div class="people_header_shape shape8">
			<a href="<?php echo $header[7]['page_link']; ?>">
				<img src="<?php echo $header[7]['profile_picture']; ?>" title="<?php echo $header[7]['username']; ?>" />
			</a>
		</div>
	</div>
	<div class="people_header_shape shape9">
		<a href="<?php echo $header[8]['page_link']; ?>">
			<img src="<?php echo $header[8]['profile_picture']; ?>" title="<?php echo $header[8]['username']; ?>" />
		</a>
	</div>
	<div class="people_header_shape shape10">
		<a href="<?php echo $header[9]['page_link']; ?>">
			<img src="<?php echo $header[9]['profile_picture']; ?>" title="<?php echo $header[9]['username']; ?>" />
		</a>
	</div>
</div>

<div class="people_left_content displayInline">
	<h3>People</h3>
	<div class="people_menu_list">
		<a class="active" href="a">A</a>
		<a href="b">B</a>
		<a href="c">C</a>
		<a href="d">D</a>
		<a href="e">E</a>
		<a href="f">F</a>
		<a href="g">G</a>
		<a href="h">H</a>
		<a href="i">I</a>
		<a href="j">J</a>
		<a href="k">K</a>
		<a href="l">L</a>
		<a href="m">M</a>
		<a href="n">N</a>
		<a href="o">O</a>
		<a href="p">P</a>
		<a href="q">Q</a>
		<a href="r">R</a>
		<a href="s">S</a>
		<a href="t">T</a>
		<a href="u">U</a>
		<a href="v">V</a>
		<a href="w">W</a>
		<a href="x">X</a>
		<a href="y">Y</a>
		<a href="z">Z</a>
	</div>

	<ul class="people_list">
		<?php echo $people; ?>
	</ul>
</div><div class="people_right_content displayInline">
	Online (<?php echo $online['online']; ?>)

	<div class="people_search">
		<input type="text" value="Search" class="people_search_input">
		<button class="people_search_button"></button>
	</div>

	<div class="people_online_container">
		<ul class="people_online_list">
			<?php echo $online['html']; ?>
		</ul>
	</div>
</div>

<script>
	current_script = "people";
	current_css = "people";

	loader.load("media/css/pages/people.css", "css");
	loader.load("media/javascript/pages/people.js", "javascript");
</script>