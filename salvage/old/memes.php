<?php defined('SYSPATH') or die('No direct script access.');

class Model_Memes extends Model{
	/* 
	* Get data from the database for memes Overview and Top 100
	* 
	* @limit		int		posts to be retrieved
	* @offset		string	contains column name or "" empty string
	* @user			int		user data object will be false if user is not logged in
	* @action		string	determines in what way to retrieve data
	*
	* @return 		string
	*/
	public function retrieve_memes($limit, $offset, $user, $action = false){
		$i 		= 1;
		$data	= array("keys" => array());

		//HTML data arrays
		$header 	= array();
		$header_top = "";


		//select memes ids from the index
		$data['index'] = Database::instance()
			->select(array("*"))
			->from("index", "memes")
			->slice($offset, "", 10, false)
			->execute(true);

		if($action == "load_extra" && $data)
			unset($data['index'][0]);

		foreach ($data['index'] as $key => $value)
			$data['keys'][$key] = $value[1];

		$data["memes"] = Database::instance()->select(array("title", "author_id", "path_thumb", "path", "privacy", "date"))->from("memes", $data['keys'])->execute(false, true);

		$data["counters"] = Database::instance()->select(array("likes", "dislikes", "comments"))->from("counters", $data['keys'])->execute(false, true);

		$data["comments"] = Database::instance()->select(array("*"))->from("comments", $data['keys'])->execute(false, true);

		//if user is logged in check his interactions with this meme
		if($user)
			$data["actions"] = Database::instance()->select(array("*"))->from("events_data", $data['keys'])->execute();
		else
			$data["actions"] = false;

		$selected = array();
		//generate header pictures
		while (count($header) < 6) {
			$key = array_rand($data['memes']);

			if($key != null && !in_array($key, $selected)){
				$header[] = array( $data['memes'][$key]['path'], $key  );

				$selected[] = $key;
			}elseif( count($data['memes']) <= count($selected) ){
				$header[$i] = array( "", ""  );
			}
		}

	
		//iterate trough selected memes, check for privacy and get author id's
		$users = array();
		foreach ($data["memes"] as $key => $values){

			if( ( $values['privacy'] === "public" || $values['privacy'] === "friends" || $values['privacy'] === "followers" ) )
				$users[] = $values['author_id'];
			else
				unset($data["memes"][$key]);
		}

		//select user data
		$users = Database::instance()->select(array("username", "page_link", "profile_picture"))->from("users", $users)->execute(false, true);

		//merge user data with memes
		foreach($data['memes'] as $key => $value){
			//user might not exists, so we have to delete meme as well
			if(isset($users[$value['author_id']]))
			 	$data['memes'][$key]['user_data'] = $users[$value['author_id']];
			 else
			 	unset($data['memes'][$key]);
		}

		unset($users);

		$list = $this->render_memes_column($data, $user, $limit);
		

		$top = Database::instance()->select(array("*"))->from("top", "memes_100")->limit(6)->execute();
		
		if($top)
			$top = Database::instance()->select(array("path_thumb"))->from("memes", $top)->limit(6)->execute(false, true);

		if($top){
			$i = 1;
			foreach ($top as $key => $value) {
				$header_top .= ' 
					<a href="meme/'.$key.'">
						<div class="content_header_count c'.$i.'">
							<img src="'.$value['path_thumb'].'" />
						</div> 
					</a>';
				$i++;
			}
		}

		if($action == "load_extra")
			return $list;
		else
			return array(
				"html" 			=> $list,
				"header"		=> $header,
				"header_top"	=> $header_top
			);
	}

	/* 
	* Generate HTML for memes Overview and Top 100
	* 
	* @post_data	array	contains all needed information about the posts
	* @user			mixed	contains user data object, false otherwise
	* @limit		int		rows to be retrieved
	*
	* @return 		string
	*/
	public function render_memes_column($post_data, $user, $limit){
		$html = "";
		$i = 1;

		foreach($post_data['index'] as $key => $value){
			if(!isset($post_data['memes'][$value[1]]) || !isset($post_data['counters'][$value[1]]))
				continue;

			$data 		= $post_data['memes'][$value[1]];
			$counters	= $post_data['counters'][$value[1]];

			if($i > $limit)
				break;

			$i++;

			$html .= '
				<li class="list_v1" id="'.$value[0]->string.'">
					<div class="memes_list_header_container">
						<div class="memes_list_header_img">
							<img src="'.$data['user_data']['profile_picture'].'">
						</div>
						
						<div class="memes_header_v1">
							<a class="my_page" href="'.$data['user_data']['page_link'].'">'.$data['user_data']['username'].'</a>
							<div class="smile_icon"></div> 
							<span class="memes_likes_count">'.$counters['likes'].' </span>
							<div class="comments_icon"></div> 
							'.$counters['comments'].'
							<time class="livetimestamp" datetime="'.$data['date'].'">'.Time::time_ago($data['date']).'</time>
						</div>
					</div>
					
					<div class="memes_title_v1"><a href="meme/'.$value[1].'/"> '.$data['title'].'</a></div>
					
					<div class="memes_container_v1">
						<a href="meme/'.$value[1].'">
							<div class="memes_img_container_v1">
								<img src="'.$data['path'].'" />
							</div>
						</a>
					</div>
					
					<div class="memes_info_box_v1">
						<div class="memes_tools_container_v1">
							<button data-id="'.$value[1].'" class="memes_dislike memes_tools_dislike_v1 '.($user && isset($post_data['actions'][$value[1]]["dislikes_".$user->uuid]) ? "active" : "").'"></button>
							<button data-id="'.$value[1].'" class="memes_like memes_tools_like_v1 '.($user && isset($post_data['actions'][$value[1]]["likes_".$user->uuid]) ? "active" : "").' "></button>
							
							<button class="memes_tools_favourite_v1"></button>
							<button class="memes_tools_comment_v1"></button>
							
							<button class="memes_tools_share_v1"></button>
						</div>';
						if(isset($value['user_comments'])) {
							$i = 1;
							foreach ($value['user_comments'] as $key => $value) {
								$value = json_decode($value, true);
								$html .= '
									<div class="meme_info_comment_container meme_info_comment_box'.$i.'">
										<a class="meme_info_comment_username my_page" href="'.$value['user_page'].'"> '.$value['username'].' </a>
										<div class="meme_info_comment_likes dark_color">+'.count($value['likes']).' </div>
										<p class="meme_info_comment_comment"> '.$value['message'].' </p>
									</div>
								';
								$i++;
							}
						}
			$html .= '</div>
				</li>
			';
		}
		
		return $html;
	}

	public function sidebar_most_popular(){
		return "";
	}
}