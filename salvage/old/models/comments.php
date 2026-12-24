<?php defined('SYSPATH') or die('No direct script access.');

class Model_Comments extends Model{
	/* 
	* Retrieve comments
	*
	* @id	string	post id
	* @user	mixed	false or user object
	* return array
	*/
	public function retrieve_comments($id, $user){
		$html = "";
		$data = array(
			"comments"	=> null,
			"users"		=> null,
			"counters"	=> null
		);

		$data['comments'] = Database::instance()
					->select(array("*"))
					->from("comments",  $id)
					->limit(10)
					->execute(false);

		if($data['comments'] != false){

			foreach($data['comments'] as $key => $value){
				$data['comments'][$key] = json_decode($value, true);

				$data['users'][] = $data['comments'][$key]['author_id'];
			}

			$data['users'] = Database::instance()->select(array("username", "profile_picture", "page_link"))->from("users",  $data["users"])->execute(false, true);
			$data['counters'] = Database::instance()->select(array("*"))->from("users",  $id)->execute();

			//generate comments html
			$html = $this->render_comment($data, $user->uuid);
		}

		return $html;
	}
	
	/*
	* Paginate
	* @table string
	* @post_id string
	* @page int
	* @return HTML string
	*/
	public function paginate($table, $post_id, $page){
		$data = Database::instance()
					->select(array("*"))
					->from($table,  $post_id."_comments")
					->slice("", "", $page * 10, true)
					->execute();
		$data = array_slice($data, -10, 10);
		
		return $this->render_comment($data);
	}
	
	/*
	* Retrieve single reply 
	* Replies are stored in wide rows as follows: `postID_comments`
	* @table table in which comments are stored
	* @page_id page id (meme/song id...)
	* @message_id
	* @return HTML string
	*/
	public function retrieve_reply($table, $page_id, $message_id){
		$data = Database::instance()
					->select(array($message_id))
					->from($table,  $page_id."_comments")
					->execute();

		$data = Database::instance()
					->select(array( array($data[$message_id], $message_id) ))
					->from("comments",  $page_id)
					->execute(true);

		
		
		if(!$data) return '<li class="meme_comments_list">Comment has been deleted</li>';
		
		return $this->render_comment($data);
	}
	
	/*
	* Delete comment
	* First checks if user is comment owner
	* @uuid string
	* @table string
	* @comment_id string
	* @post_id string
	* @return void
	*/
	public function delete($uuid, $table, $comment_id, $post_id){

		$check = Database::instance()->select(array($comment_id))->from($table, $post_id."_comments")->execute();

		if($check){
			$data = Database::instance()->select(array( array($check[$comment_id], $comment_id)) )->from("comments", $post_id)->execute(true);
			
			$data = json_decode($data[0][1], true);

			if($data['uuid'] == $uuid){
				Database::instance()->delete($post_id, array( array($check[$comment_id], $comment_id) ))->from("comments")->execute(true);
				Database::instance()->delete($post_id."_comments", array( $comment_id ))->from($table)->execute();
				
				$action = explode("_", $table);
				$post_data = Database::instance()->select(array("comments"))->from($action[0], $post_id)->execute();

				$post_data['comments'] = $post_data['comments'] - 1;

				Database::instance()->insert($action[0], $post_id)->values($post_data)->execute();
			}
		}
	}
	
	/**
	* Like/Dislike 
	*
	* @action string
	* @comment_id string
	* @post_id string
	* @table string
	* @user_id string
	* @return array
	*/
	public function like($action, $comment_id, $post_id, $table, $user_id){
		//get comment data
		$votes 	= Database::instance()->select(array($comment_id))->from($table, $post_id."_comments")->execute();
		$data 	= Database::instance()->select(array( array(intval($votes[$comment_id]), $comment_id) ))->from("comments", $post_id)->execute(true);	
		
		$data = json_decode($data[0][1], true);

		if($action == "like" && !in_array($user_id, $data["likes"]) ){
			unset( $data['dislikes'][array_search($user_id, $data['dislikes'])] );
			$data['likes'][] = $user_id;
		}elseif($action == "dislike" && !in_array($user_id, $data["dislikes"]) ){
			unset( $data['likes'][array_search($user_id, $data['likes'])] );
			$data['dislikes'][] = $user_id;
		}else{
			return array(
				"status" => false
			);
		}

		Database::instance()->delete($post_id, array( array($votes[$comment_id], $comment_id)))->from("comments", $post_id)->execute(true);

		$votes = count($data['likes']) - count($data['dislikes']);

		if($votes < 0)
			$votes = 0;

		Database::instance()
			->insert("comments", $post_id)
			->values(array(array(
				array($votes, $comment_id),
				json_encode($data)
			)))
			->execute(true);

		Database::instance()->insert($table, $post_id."_comments")->values(array($comment_id => $votes))->execute();

		return array(
			"status" 	=> true,
			"likes"		=> "+" . count($data['likes']),
			"dislikes"	=> "-" . count($data['dislikes'])
		);
	}
	
	/*
	* Mark comment as a spam
	* If 10 users marks it as a spam it will be deleted
	* Once user marks it as a spam he won't be able to see it anymore
	*/
	public function report_spam($comment_id, $post_id, $table, $user_id){
		$votes = Database::instance()->select(array($comment_id))->from($table, $post_id."_comments")->execute();
		$data = Database::instance()->select(array( array(intval($votes[$comment_id]), $comment_id) ))->from("comments", $post_id)->execute(true);	
		$data = json_decode($data[0][1], true);
		
		if(count($data['spam']) > 10){
			Database::instance()->delete($post_id, array( array($votes[$comment_id], $comment_id) ))->from("comments")->execute(true);
			Database::instance()->delete($post_id."_comments", array( $comment_id ))->from($table)->execute();
		}else{
			$data['spam'][] = $user_id;
			
			Database::instance()
				->insert("comments", $post_id)
				->values(array(array(
					array($votes[$comment_id], $comment_id),
					json_encode($data)
				)))
				->execute(true);
		}
	}
	
	/*
	* Generate HTML string for the comments
	* @data mixed
	* @uuid optional used to determine if user is comment author
	* @return HTML string
	*/
	public function render_comment($data, $user_id){
		$html = "";

		foreach($data['comments'] as $key => $value){
			$user = $data["users"][$value['author_id']];
			$counters = $data["counters"][$key];

			/*$html .= '
				<li class="comments_list" id="'.$key.'" >
					<a href="'.$user['page_link'].'">
						<img src="'.$user['profile_picture'].'" />
					</a>
					
					<div class="comment_content">
						<a class="my_page dark_color comments_username" href="'.$user['page_link'].'">'.$user['username'].'</a>
						<time class="livetimestamp" datetime="'.$value['date'].'">'.Time::time_ago($value['date']).'</time>
						
						<p>'.$value['message'].'</p>
						
						<div class="comments_tools">
							<span class="c_likes">+'.$counters['likes'].'</span>
							<a class="comment_like" href="#">Like</a>

							<span class="c_dislikes">-'.$counters['dislikes'].'</span>
							<a class="comment_dislike" href="#">Dislike</a>
							
							<a class="comments_reply" id="'.$key.'" href="#">Reply</a>
							<a class="comment_spam" href="#">Mark as spam</a>
							'.( $user_id === $value['author_id'] ? '<a id="'.$key.'" class="comment_delete" href="#">Delete</a>' : '' ).'
							<a id="" class="comment_show_reply" href="#">(show comment)</a>
						</div>
					</div>
				</li>
			';
			*/

			$html .= '
				<li class="video-list-li">
					<div class="video-comments-left displayInline">
						<img src="media/images/artwork.jpg" />
					</div>

					<div class="video-comments-right displayInline">
						<div>
							User Username 8mins ago
						</div>

						<div>
							After a second time listening, I have to corret myself. This is epic! :D
						</div>

						<div>
							<button>Like</button>
							<button>Dislike</button>
						</div>
					</div>
				</li>
			';
		}
		
		return $html;
	}
}	