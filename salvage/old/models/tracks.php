<?php defined('SYSPATH') or die('No direct script access.');

class Model_Tracks extends Model{
	public function tracks_overview(){
		$i				= 1;
		$html			= "";
		$header			= array();
		$header_top		= "";
		$data			= array(
			"tracks"	=> array(),
			"counters"	=> array(),
			"index"		=> array(),
			"keys"		=> array()
		);

		$data["index"] = Database::instance()->select(array("*"))->from("index", "tracks")->slice("", "", 1000, false)->execute(true);

		foreach ($data['index'] as $key => $value)
			$data['keys'][$key] = $value[1];

		$data["tracks"] = Database::instance()
							->select(
								array(
									"title",
									"author_id",
									"path_thumb",
									"path",
									"privacy",
									"date",
									"artists",
									"length",
									"rating"
								)
							)
							->from("tracks", $data['keys'])
							->execute(false, true);

		$data["counters"] = Database::instance()->select(array("likes", "dislikes"))->from("counters", $data['keys'])->execute(false, true);

		$html = $this->tracks_list($data);

		$selected = array();
		//generate header pictures
		while (count($header) < 10) {
			$key = array_rand($data['tracks']);

			if($key != null && !in_array($key, $selected)){
				$header[] = array( $data['tracks'][$key]['path'], $key  );

				$selected[] = $key;
			}elseif( count($data['tracks']) <= count($selected)){
				$header[] = array( "", ""  );
			}
		}

		$top = Database::instance()->select(array("*"))->from("top", "tracks_100")->limit(6)->execute();
		
		if($top)
			$top = Database::instance()->select(array("path_thumb"))->from("tracks", $top)->limit(6)->execute(false, true);

		if($top){
			$i = 1;
			foreach ($top as $key => $value) {
				$header_top .= ' 
					<a href="track/'.$key.'">
						<div class="content_header_count c'.$i.'">
							<img src="'.$value['path_thumb'].'" />
						</div> 
					</a>';
				$i++;
			}
		}


		return array(
			"html"				=> $html,
			"header_sections"	=> $header,
			"header_top"		=> $header_top
		);
	}

	public function tracks_list($data){
		$html	= "";
		$class	= "";

		foreach($data['tracks'] as $key => $value){
			$class = $class == "" ? "music_list_item_v2" : "";

			$html .='
			<li class="music_list_item '.$class.'" >
				<div class="music_list_block_icon "></div>
				<a href="track/'.$key.'" class="music_list_block_title">'.$value['title'].'</a>
				<div class="music_list_block_name">'.$value['artists'].'</div>
				<div class="music_list_block_length">'.$value['length'].'</div>
				<div class="music_list_block_rate">
			';
			//add ratings
			for($i = 1; $i <= intval($value['rating']); $i++)
				$html .= '<div class="music_list_star"></div>';
				
			$html .='
				</div>
				<div class="music_list_block_tools">
					<button class="music_tools_like"></button>
					<button class="music_tools_dislike"></button>
					<button class="music_tools_comment"></button>
					<button class="music_tools_favourite"></button>
					<button class="music_tools_share"></button>
				</div>
			</li>'
			;
		}

		return $html;
	}
}