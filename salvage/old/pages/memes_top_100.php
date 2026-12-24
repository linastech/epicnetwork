<div class="cleft_memes_container displayInline" >
	<div class="cleft_memes_header">
		<h3>Memes</h3>	
		<a href="memes/overview">Overview</a>
		<a href="memes/recommended">Recommended</a>
		<a href="memes/top100" style="text-decoration:underline;">Top 100</a>
		
		<div class="cleft_memes_search">
			<input type="text" value="Search for tracks, playlists, groups, people & more" class="cleft_memes_search_input"/>
			<button class="cleft_memes_search_button"></button>
		</div>
		
		<h4>Top 100</h4>

		<select class="memes_categories_old_menu">
			<option value="">3 Days</option>
		</select>
		
		<select class="memes_categories_menu">
			<option value="">All categories</option>
		</select>
		
	</div>
	
	<ul class="memes_container" style="background: white;padding-top: 20px;">
		<?php if(isset($memes)) echo $memes; ?>
	</ul>
</div>

<!--Right column starts-->
<div class="memes_cright_container displayInline" style="margin-top:93px;">
	<div class="memes_adv">
		<div class="memes_adv_title">Advertisement</div>
	</div>
	
	<div class="memes_cright_navigation">
		Most Popular (show all) 
	</div>
	
	<ul class="sidebar_list_v1">
		<?php echo $sidebar; ?>
	</ul>
</div>
<!--Right column ends-->