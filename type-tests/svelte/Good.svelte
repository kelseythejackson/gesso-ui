<script lang="ts">
  let open = $state(false);
</script>

<sta-select label="Size" required hideLabel onsta-open={(e) => (open = e.detail.open)}>
  <sta-option value="s">Small</sta-option>
</sta-select>
<sta-tree selection="single" onsta-select={(e) => e.detail.item.level}></sta-tree>
<sta-slider label="Volume" value={5}></sta-slider>
<p>{open}</p>
