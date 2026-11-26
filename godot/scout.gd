extends CharacterBody2D

signal arrow_released(origin: Vector2, facing: int, size_factor: float)
const SPEED := 106.0
var facing := 1
var shot_time := -1.0
var stride_time := 0.0
var idle_time := 0.0
var size_factor := 1.0

func _ready() -> void:
	for entry: Array in [
		["walk_left", KEY_A, KEY_LEFT], ["walk_right", KEY_D, KEY_RIGHT],
		["walk_up", KEY_W, KEY_UP], ["walk_down", KEY_S, KEY_DOWN],
		["loose_arrow", KEY_SPACE]
	]:
		var action := StringName(entry[0])
		if not InputMap.has_action(action):
			InputMap.add_action(action)
		for key: Key in entry.slice(1):
			var event := InputEventKey.new()
			event.physical_keycode = key
			InputMap.action_add_event(action, event)
	update_sprite(0, 0)

func _physics_process(delta: float) -> void:
	var direction := Input.get_vector("walk_left", "walk_right", "walk_up", "walk_down")
	if shot_time < 0.0 and Input.is_action_just_pressed("loose_arrow"):
		shot_time = 0.0
	if shot_time >= 0.0:
		velocity = Vector2.ZERO
		var previous := shot_time
		shot_time += delta
		if previous < 0.37 and shot_time >= 0.37:
			arrow_released.emit(position + Vector2(facing * 40, -73) * size_factor, facing, size_factor)
		var shot_frame := mini(5, int(shot_time / 0.37 * 6))
		if shot_time >= 0.37:
			shot_frame = 6 if shot_time < 0.48 else 7
		update_sprite(2, shot_frame)
		if shot_time >= 0.60:
			shot_time = -1.0
		return
	if absf(direction.x) > 0.1:
		facing = 1 if direction.x > 0 else -1
	velocity = direction * SPEED * size_factor
	var before := position
	move_and_slide()
	var moved := position.distance_to(before)
	if moved > 0.02:
		stride_time += moved / (34.0 * size_factor)
		update_sprite(1, int(stride_time * 8) % 8)
	else:
		idle_time += delta
		update_sprite(0, int(idle_time * 6) % 8)

func update_sprite(row: int, column: int) -> void:
	size_factor = lerpf(0.54, 1.02, clampf((position.y - 90.0) / 320.0, 0.0, 1.0))
	$Sprite.scale = Vector2(facing * size_factor, size_factor)
	$Sprite.frame_coords = Vector2i(column, row)
	z_index = roundi(position.y)
