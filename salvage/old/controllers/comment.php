<?php defined('SYSPATH') or die('No direct script access.');

class Controller_comment extends Controller{
	public $user = false;
	
	public function before(){
		parent::before();
		
		$auth = Auth::instance();
		
		if($auth->logged_in())
			$this->user = $auth->get_user();
			
	}
	
	/*
	* Write comment
	* Uses Comments module for database interactions
	* Receives as POST data
	* Insert or reply
	* At the time we only have two CF for comments: `memes_comments` and `tracks_comments`
	* Comments works the same way as it does in youtube
	* Basically we store normal comments in wide row `postId_comments`
	* If comment got a reply we update the comment user is replying to and set "reply" => "commentId"
	* Replied comments are stored in wide row `postId_replied`
	* There is no limit to how deep replies can go
	*
	* @message string
	* @post_id string
	* @reply_id string
	* @action string (CF name)
	* @return void
	*/
	public function action_write(){
		//only allow ajax calls
		if(!$this->request->is_ajax()) 
			$this->request->redirect("error/404");
		
		$post		= $this->request->post();
		$message	= Model::factory("comments");
		$id			= (string) microtime(true);
		
		//TODO filter message
		$msg = str_replace("\n", "<br />", htmlspecialchars($post['message']));
		
		$data = array(
			"author_id"		=> $this->user->uuid,
			"date"			=> date("Y-m-d H:i:s"),
			"message"		=> $post['message'],
			"reply"			=> null
		);
		
		//insert comment
		Database::instance()
			->insert("comments", $post['id'])
			->values(array($id => json_encode($data)))
			->execute();

		//insert counters
		Database::instance()
			->insert("counters", $post['id'])
			->values(
				array(
					$id."-likes"	=> 0,
					$id."-dislikes"	=> 0,
					$id."-replies"	=> 0,
					$id."-spam"		=> 0
				)
			)
			->execute();
	}
	
	/*
	* Get comment
	* Uses Comments module for database interactions
	* POST data:
	* @page -> CF name
	* @post_id -> meme or music id
	* @message_id
	* @return void
	*/
	public function action_get_comment(){
		//only allow ajax calls
		if(!$this->request->is_ajax()) $this->request->redirect("error/404");
		
		$post = $this->request->post();
		$message = Model::factory("comments");
		
		$response =  $message->retrieve_reply($post['page']."_actions", $post['post_id'], $post['message_id']);
		
		echo $response;
	}
	
	/*
	* Delete comment
	* Uses Comments module for deletion
	* POST data:
	* @comment_id
	* @post_id (meme/music, etc..)
	* @page
	* @return void
	*/
	public function action_delete_comment(){
		//only allow ajax calls
		if(!$this->request->is_ajax()) $this->request->redirect("error/404");
		
		$post = $this->request->post();
		$message = Model::factory("comments");
		
		$message->delete($this->user->uuid, $post['page']."_actions", $post['comment_id'], $post['post_id']);
	}
	
	/*
	* Like/Dislike comment
	* Uses Comments module for database interaction
	* POST data:
	* @action string (like || dislike)
	* @comment_id string
	* @post_id string
	* @page string (meme/music, etc..)
	* @return void
	*/
	public function action_like_comment(){
		//only allow ajax calls
		if(!$this->request->is_ajax()) $this->request->redirect("error/404");
		
		$post = $this->request->post();
		$message = Model::factory("comments");
		
		//TODO check if logged in
		
		
		echo json_encode(
			$status = $message->like($post['action'], $post['comment_id'], $post['post_id'], $post['page']."_actions", $this->user->uuid)
		);
		
	}
	
	/*
	* Comments pagination
	* Uses Comments module for database interaction
	* POST data:
	* @page
	* @page_id
	* @post_id
	* @return void
	*/
	public function action_pagination_comment(){
		//only allow ajax calls
		if(!$this->request->is_ajax()) $this->request->redirect("error/404");
		
		$post = $this->request->post();
		$message = Model::factory("comments");
		
		echo $message->paginate($post['page_id']."_actions", $post['post_id'], intval($post['page']));
	}
	
	/*
	* Mark comment as spam
	* If 10 users marked is a spam comment will be deleted
	* Uses Comments module for database interaction
	* POST data:
	* @page
	* @page_id
	* @post_id
	* @return void
	*/
	public function action_spam_comment(){
		//only allow ajax calls
		if(!$this->request->is_ajax()) $this->request->redirect("error/404");
		
		$post = $this->request->post();
		$message = Model::factory("comments");
		
		$message->report_spam($post['comment_id'], $post['post_id'], $post['page']."_actions", $this->user->uuid);
	}
}