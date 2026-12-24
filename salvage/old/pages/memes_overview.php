<div style="margin-bottom: 40px; position:relative;" class="memes_header_container">
	<div class="memes_header_menu_container">
		<button class="memes_header_menu_title textOverflow"><div class="textOverflow">Top Artists</div></button>

		<ul class="memes_header_menu_list">
			<li data-value="Top Artists">Top</li>
			<li data-value="Recommended">Recommended</li>
			<li data-value="Random">Random</li>
		</ul>
	</div>

	<div class="content_header_container">
		
		<div class="content_header_memeshape_1 content_header_shapes">
			<a href="meme/<?php echo $header[0][1]; ?> ">
				<img src="<?php echo $header[0][0]; ?> " />
			</a>
		</div>

		<div class="content_header_memeshape_2 content_header_shapes">
			<a href="meme/<?php echo $header[1][1]; ?> ">
				<img src="<?php echo $header[1][0]; ?> " />
			</a>
		</div>

	
		<div class="content_header_memeshape_3 content_header_shapes">
			<a href="meme/<?php echo $header[2][1]; ?> ">
				<img src="<?php echo $header[2][0]; ?> " />
			</a>
		</div>

		
		<div class="content_header_memeshape_4 content_header_shapes">
			<a href="meme/<?php echo $header[3][1]; ?> ">
				<img src="<?php echo $header[3][0]; ?> " />
			</a>
		</div>


		<div class="content_header_memeshape_5 content_header_shapes">
			<a href="meme/<?php echo $header[4][1]; ?> ">
				<img src="<?php echo $header[4][0]; ?> " />
			</a>
		</div>

	
		<div class="content_header_memeshape_6 content_header_shapes">
			<a href="meme/<?php echo $header[5][1]; ?> ">
				<img src="<?php echo $header[5][0]; ?> " />
			</a>
		</div>
	</div>

	<div class="content_header_count_container">
		<?php echo $header_top; ?>
	</div>
</div>

<!--Left column starts-->
<div class="cleft_memes_container displayInline">
	<div class="cleft_memes_header">
		<h3>Memes</h3>	
		<a href="memes/overview" style="text-decoration:underline;">Overview</a>
		<a href="memes/recommended">Recommended</a>
		<a href="memes/top100">Top 100</a>
		
		<div class="cleft_memes_searchv2">
			<input type="text" value="Search for tracks, playlists, groups, people & more" class="cleft_memes_search_input"/>
			<button class="cleft_memes_search_button"></button>
		</div>
		
		<h4 style="margin-top:40px;">Featured</h4>
	</div>
	
	<ul class="memes_container">
		<?php if(isset($memes)) echo $memes; ?>
	</ul>
</div>
<!--Left column ends-->

<!--Right column starts-->
<div class="memes_cright_container displayInline">
	<div class="memes_adv">
		<div class="memes_adv_title">Advertisement</div>
	</div>

	<ul class="sidebar_list_v1">
		<?php echo $sidebar; ?>
	</ul>
</div>
<!--Right column ends-->

<script>
	current_script = "memes";
	current_css = "memes";

	loader.load("media/css/pages/memes.css", "css");
	loader.load("media/javascript/pages/memes.js", "javascript");
</script>